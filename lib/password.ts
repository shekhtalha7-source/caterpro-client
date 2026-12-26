
import bcrypt from "bcrypt";

// Password hash করার জন্য salt rounds
const SALT_ROUNDS = 10;

// নতুন password hash করবে
export const hashPassword = async (
  password: string
): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

// Login-এর সময় password verify করবে
export const comparePassword = async (
  password: string,
  passwordHash: string
): Promise<boolean> => {
  return bcrypt.compare(password, passwordHash);
};
