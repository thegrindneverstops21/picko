export const MAX_NAME_LENGTH = 60;
export const MAX_QUANTITY = 999;

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const ok = <T>(value: T): ValidationResult<T> => ({ ok: true, value });
const fail = (error: string): ValidationResult<never> => ({ ok: false, error });

export function normalizeName(name: string): string {
  return name.replace(/\s+/g, " ").trim();
}

export function validateName(raw: string): ValidationResult<string> {
  const name = normalizeName(raw);
  if (name.length === 0) return fail("Enter an item name.");
  if (name.length > MAX_NAME_LENGTH)
    return fail(`Keep the name under ${MAX_NAME_LENGTH} characters.`);
  return ok(name);
}

export function validateQuantity(
  raw: string | number,
): ValidationResult<number> {
  const text = String(raw).trim();
  if (!/^\d+$/.test(text))
    return fail("Quantity must be a whole number, 1 or more.");
  const value = Number(text);
  if (!Number.isSafeInteger(value) || value < 1)
    return fail("Quantity must be a whole number, 1 or more.");
  if (value > MAX_QUANTITY)
    return fail(`Quantity can't be more than ${MAX_QUANTITY}.`);
  return ok(value);
}

export function isValidQuantity(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 1 &&
    value <= MAX_QUANTITY
  );
}
