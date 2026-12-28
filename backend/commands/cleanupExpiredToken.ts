import { deleteExpiredPasswordResetToken } from "../model/authModel";

async function cleanupExpiredToken() {
  try {
    console.log("Starting Password reset cleanup started", new Date());

    const res = await deleteExpiredPasswordResetToken();

    console.log(`Deleted ${res.count} expired reset password token`);

    process.exitCode = 0;
  } catch (error) {
    console.log("Failed to cleanup expired failed", error);
    process.exitCode = 1;
  }
}
cleanupExpiredToken();
