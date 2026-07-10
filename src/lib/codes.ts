import { randomBytes } from "node:crypto";

export function generateUniqueCode(prefix: "MGR" | "DIR"): string {
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${suffix}`;
}
