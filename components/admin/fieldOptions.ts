// Option helpers for the club-styled Select (components/admin/fields.tsx). Kept out of
// that client module so Server Components can call them.

export interface SelectOption {
  value: string;
  label: string;
  group?: string;
  disabled?: boolean;
}

// Consecutive years as select options, oldest first.
export function yearOptions(from: number, to: number): SelectOption[] {
  return Array.from({ length: to - from + 1 }, (_, i) => ({ value: String(from + i), label: String(from + i) }));
}
