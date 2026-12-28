import z from "zod";

export const registerSchema = z.object({
  username: z.string().min(1, "Username is required"),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 character"),
  role: z.enum(["customer", "restaurant_owner", "delivery_partner"]),
});

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const acceptRestaurantInvitationSchema = z.object({
  token: z.string().min(1, "Invitation token is required"),
});
