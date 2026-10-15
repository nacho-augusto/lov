-- Supabase Auth stores a random password for accounts created by email link/OTP, so the
-- "account without a password" condition of 0007 and 0010 refused every real user:
-- nobody could claim an invitation or open the member portal.
-- * Portal: the session check alone is enough. A password session (amr "password") is
--   refused on every call, so a password set on the account beforehand gains nothing.
-- * Invitations: the panel trusts admin_users regardless of how a session was opened, so
--   claiming now wipes any password on the account. A password registered in advance
--   for an invited address stops working the moment the real owner claims by link.

begin;

-- The claim updates auth.users; fail now rather than at the first sign-in.
do $$
begin
  if not has_table_privilege('auth.users', 'UPDATE') then
    raise exception 'The migration role cannot update auth.users';
  end if;
end $$;

create or replace function club.claim_invitation() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_email text;
  v_active boolean;
  inv club.invitations;
begin
  if uid is null then
    return false;
  end if;

  select active into v_active from club.admin_users where id = uid;
  if v_active then
    return true;
  end if;

  -- The session must come from proving control of the mailbox (link/OTP) or Google.
  if not exists (
    select 1 from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) e
    where e ->> 'method' in ('otp', 'magiclink', 'oauth')
  ) then
    return false;
  end if;

  select lower(email) into v_email
  from auth.users
  where id = uid and email_confirmed_at is not null;
  if v_email is null then
    return false;
  end if;

  select * into inv
  from club.invitations
  where email = v_email and accepted_at is null and revoked_at is null
  for update;
  if not found then
    return false;
  end if;

  -- Admins sign in by link or Google only: drop any password set before the claim.
  update auth.users set encrypted_password = '' where id = uid;

  insert into club.admin_users (id, email, full_name, invited_by, active)
  values (uid, v_email, inv.full_name, inv.invited_by, true)
  on conflict (id) do update
    set active = true,
        email = excluded.email,
        full_name = coalesce(excluded.full_name, club.admin_users.full_name);

  delete from club.admin_user_roles where admin_user_id = uid;
  insert into club.admin_user_roles (admin_user_id, role)
  select uid, unnest(inv.roles);

  update club.invitations set accepted_at = now() where id = inv.id;
  return true;
end;
$$;

create or replace function club.portal_member_ids() returns setof uuid
language sql stable security definer set search_path = '' as $$
  select m.id
  from club.members m
  join auth.users u on u.id = (select auth.uid())
  where m.active
    and m.email is not null
    and lower(m.email) = lower(u.email)
    and u.email_confirmed_at is not null
    and exists (
      select 1 from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) e
      where e ->> 'method' in ('otp', 'magiclink', 'oauth')
    );
$$;

commit;
