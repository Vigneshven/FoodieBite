import cron from "node-cron";
import { deleteExpiredPasswordResetToken } from "../model/authModel";

export function startPasswordResetScheduler() {
  cron.schedule(
    "0 2 * * *",
    async () => {
      try {
        console.log("Password reset cleanup started", new Date());

        const res = await deleteExpiredPasswordResetToken();

        console.log(`Expired reset password token deleted: ${res.count}`);
      } catch (error) {
        console.log("Password reset cleanup started failed", error);
      }
    },
    {
      timezone: "Asia/Kolkata",
      noOverlap: true,
    },
  );
}
