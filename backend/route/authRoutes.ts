import { Router } from "express";
import {
  acceptRestaurantInvitation,
  forgotPassword,
  login,
  register,
  resetPassword,
} from "../controller/authController";
import { requireAuth } from "../middleware/requireAuth";
import { validateRequest } from "../middleware/requestsMiddleware/validateRequest";
import {
  acceptRestaurantInvitationSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "../validation/authValidation";

const router = Router();

router.post("/register", validateRequest(registerSchema), register);

router.post(
  "/accept-restaurant-invitation",
  validateRequest(acceptRestaurantInvitationSchema),
  acceptRestaurantInvitation,
);

router.post("/login", validateRequest(loginSchema), login);

router.post(
  "/forgot-password",
  validateRequest(forgotPasswordSchema),
  forgotPassword,
);

router.post(
  "/reset-password",
  validateRequest(resetPasswordSchema),
  resetPassword,
);

router.get("/me", requireAuth, async (req, res) => {
  const user = req.currentUser;

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.status(200).json({
    id: user.id,
    username: user.username,
    role: user.role,
    status: user.status,
  });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  return res.status(200).json({ message: "Logged out successfully" });
});

export default router;
