import bcrypt from "bcryptjs";

const ROUNDS = 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * A valid bcrypt hash of a random string. Compared against when the account does not exist,
 * so a login attempt takes the same time whether the phone number is registered or not.
 */
export const DUMMY_HASH = "$2b$12$XN.5nxm/55.tAu2n5o1xmuC94XG.ouNlaShmwuM9ATQ3VyUWB06iC";
