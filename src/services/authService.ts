import { findUserByEmail } from "@/repositories/userRepository";
import { SessionUser, signSessionToken, verifyPassword } from "@/lib/auth";
import { UserRole } from "@/constants/roles";

export async function authenticateStaff(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) {
    return { error: "INVALID_CREDENTIALS" as const };
  }

  const isValid = verifyPassword(password, user.passwordHash);
  if (!isValid) {
    return { error: "INVALID_CREDENTIALS" as const };
  }

  const sessionUser: SessionUser = {
    id: user.id,
    companyId: user.companyId,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
  };

  const token = signSessionToken(sessionUser);
  return { user: sessionUser, token };
}
