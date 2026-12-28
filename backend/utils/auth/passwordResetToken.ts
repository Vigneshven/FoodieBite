import { generateToken, hashToken } from "../token/tokenUtils";

export function generatePasswordResetToken() {
  return generateToken();
}

export function hashPasswordResetToken(token: string) {
  return hashToken(token);
}
