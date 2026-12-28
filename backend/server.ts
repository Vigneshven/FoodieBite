import "./config/env";
import express from "express";
import cors from "cors";
import authRoutes from "@/backend/route/authRoutes";
import adminRoutes from "@/backend/route/admin/adminRoutes";
import restaurantOwnerRoutes from "@/backend/route/restaurantOwner/restaurantOwnerRoutes";
import notificationRoutes from "@/backend/route/notification/notificationRoutes";
import aiRoutes from "@/backend/route/ai/aiRoutes";
import customerRestaurantRoutes from "@/backend/route/customer/restaurantRoutes";
import customerMenuRoutes from "@/backend/route/customer/menuRoutes";
import customerCartRoutes from "@/backend/route/customer/cartRoutes";
// event listeners
import "./events/listeners/passwordResetListeners";
import { startPasswordResetScheduler } from "./scheduler/passwordResetScheduler";

const app = express();
const PORT = 4000;

app.use(express.json());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));

app.use("/api/auth", authRoutes);
// for admin
app.use("/api/admin", adminRoutes);

// for customers
app.use("/api/customer", customerRestaurantRoutes);
app.use("/api/customer/menu", customerMenuRoutes);

// carts
app.use("/api/customer", customerCartRoutes);

// for restaurant_owner
app.use("/api/restaurant-owner", restaurantOwnerRoutes);

// for notification
app.use("/api/notifications", notificationRoutes);

// for ai assistent
app.use("/api/ai", aiRoutes);

// file uploads
app.use("/uploads", express.static("public/uploads"));

startPasswordResetScheduler();

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});
