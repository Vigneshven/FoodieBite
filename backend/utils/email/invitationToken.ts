import { generateToken, hashToken } from "../token/tokenUtils";

export function generateInvitationToken() {
  return generateToken();
}

export function hashInvitationToken(token: string) {
  return hashToken(token);
}
