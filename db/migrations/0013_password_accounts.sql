-- Accounts with a password, created only by the club.
-- * Sign-in is email + password for the panel and the member portal; Google and
--   email-link sign-in are gone. Nobody signs up: an account is created when an admin
--   invites someone or registers a member with an email, and the person chooses their
--   password from a one-time link sent to that mailbox (/cuenta/clave). That link also
--   overwrites any password someone could have set on the address beforehand.
-- * Portal: password sessions are now the normal way in, so portal_member_ids no longer
--   asks for a link/OTP session. A confirmed email is still required.
-- * Invitations are still claimed from the link session (amr "otp"), before the
--   password is chosen; Google ("oauth") is no longer accepted.
-- Production must keep "Allow new users to sign up" off (accounts come only from the
-- service-role invite flow).

begin;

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

  -- The session must come from the emailed link (proves control of the mailbox).
  if not exists (
    select 1 from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) e
    where e ->> 'method' in ('otp', 'magiclink')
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

  -- Drop any password set before the claim; the app sets the chosen one right after.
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
    and u.email_confirmed_at is not null;
$$;

commit;
