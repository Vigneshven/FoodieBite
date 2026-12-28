import { enqueueEmail } from "@/backend/queues/producer/emailProducer";
import eventEmitter from "../eventEmitter";
import { PasswordResetRequestPayload } from "../eventTypes";

eventEmitter.on(
  "passwordResetRequested",
  (payload: PasswordResetRequestPayload) => {
    void enqueueEmail({
      to: payload.email,
      subject: "Reset your FoodieBite Password",
      html: `
      <h2>Password Reset Request</h2>
      <p>You requested to reset your password.</p>
      <p>
        <a href="${payload.resetUrl}">
            Reset Password
        </a>
      </p>
      <p>If you didn't request this, ignore this email.</p>
      `,
    }).catch((error) => {
      console.error("Failed to enqueue password reset email", error);
    });
  },
);
