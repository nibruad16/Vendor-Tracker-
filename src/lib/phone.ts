const ETHIOPIA = "+251";

export class PhoneValidationError extends Error {
  constructor(message = "Invalid Ethiopian phone number") {
    super(message);
    this.name = "PhoneValidationError";
  }
}

export function normalizePhone(input: string): string {
  let digits = input.replace(/\D/g, "");

  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (digits.startsWith("251")) {
    digits = digits.slice(3);
  }

  if (digits.length !== 9) {
    throw new PhoneValidationError(
      "Enter a valid 9-digit mobile number (without the leading 0)",
    );
  }

  if (!digits.startsWith("9")) {
    throw new PhoneValidationError("Ethiopian mobile numbers start with 9");
  }

  return `${ETHIOPIA}${digits}`;
}

export function toLocalPhoneDigits(phone: string): string {
  try {
    const normalized = normalizePhone(phone);
    return normalized.slice(ETHIOPIA.length);
  } catch {
    const digits = phone.replace(/\D/g, "");
    if (digits.startsWith("251")) return digits.slice(3);
    if (digits.startsWith("0")) return digits.slice(1);
    return digits;
  }
}

export function getPhoneLookupVariants(input: string): string[] {
  const variants = new Set<string>();

  try {
    const normalized = normalizePhone(input);
    const local = normalized.slice(ETHIOPIA.length);
    variants.add(normalized);
    variants.add(`0${local}`);
    variants.add(local);
    variants.add(`251${local}`);
  } catch {
    const trimmed = input.trim();
    if (trimmed) variants.add(trimmed);
  }

  return [...variants];
}

export function phonesMatch(a: string, b: string): boolean {
  try {
    return normalizePhone(a) === normalizePhone(b);
  } catch {
    return a.trim() === b.trim();
  }
}
