import type { Request, Response } from "express";
import {
  acceptRestaurantInvitationModel,
  createCustomer,
  findAdminId,
  findCustomerByEmail,
  findPasswordResetToken,
  resetCustomerPassword,
  savePasswordResetToken,
} from "@/backend/model/authModel";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { errorResponse, successResponse } from "../utils/api/apiResponse";
import { hashInvitationToken } from "../utils/email/invitationToken";
import { enqueueNotification } from "../queues/producer/notificationProducer";
import { restaurantOwnerSerializer } from "../serializer/authSerializer";
import {
  generatePasswordResetToken,
  hashPasswordResetToken,
} from "../utils/auth/passwordResetToken";
import { PasswordResetRequestPayload } from "../events/eventTypes";
import eventEmitter from "../events/eventEmitter";

export async function register(req: Request, res: Response) {
  try {
    const { username, email, password, role } = req.body;

    const existmail = await findCustomerByEmail(email);

    if (existmail) {
      return res.status(409).json({
        message: "Email Already Exists",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await createCustomer(username, email, passwordHash, role);

    if (role === "restaurant_owner") {
      try {
        const adminId = await findAdminId();
        if (adminId !== null) {
          await enqueueNotification({
            recipientId: adminId,
            title: "New Restaurant Owner Registration",
            message: `${username} has registered as a restaurant owner.Please review the registration request`,
            type: "owner_registration",
          });
        } else {
          console.log("No admin found for registration notification");
        }
      } catch (error) {
        console.log(error);
      }
    }
    return res.status(201).json({
      message: "Registeration Successfull",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Registration Failed",
    });
  }
}

export async function acceptRestaurantInvitation(req: Request, res: Response) {
  try {
    const { token } = req.body;

    const tokenHash = hashInvitationToken(token);
    const owner = await acceptRestaurantInvitationModel(tokenHash);

    if (!owner) {
      return errorResponse(res, {
        message: "Invalid or expired invitation token",
        statusCode: 400,
      });
    }
    try {
      const adminId = await findAdminId();
      if (adminId !== null) {
        await enqueueNotification({
          recipientId: adminId,
          title: "Restaurant Invitation Accepted",
          message: `${owner.username} has accept the restaurant owner invitation.They can now complete their restaurant profile`,
          type: "restaurant_invitation_accepted",
        });
      } else {
        console.log("No admin found for invitation acceptance notification");
      }
    } catch (error) {
      console.log(error);
    }
    return successResponse(res, {
      message: "Restaurant invitation accepted successfully",
      data: restaurantOwnerSerializer(owner),
    });
  } catch (error) {
    console.log(error);
    return errorResponse(res, {
      message: "Failed to accept restaurant invitation",
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    const user = await findCustomerByEmail(email);

    if (!user) {
      return res.status(401).json({
        message: "invalid email and password ",
      });
    }

    const comparePassword = await bcrypt.compare(password, user.password);

    if (!comparePassword) {
      return res.status(401).json({
        message: "invalid email and password",
      });
    }

    if (user.mustChangePassword) {
      return res.status(200).json({
        message: "Change your temporary password",
        role: user.role,
        mustChangePassword: true,
      });
    }

    if (user.status === "inactive") {
      return res.status(403).json({
        message: "Your account is suspended. Please contact an admin.",
      });
    }

    if (
      user.role === "restaurant_owner" &&
      ["pending_invitations", "invited"].includes(user.onboardingStatus)
    ) {
      return errorResponse(res, {
        message:
          "Please accept your restaurant owner invitation before logging in.",
        statusCode: 403,
      });
    }
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).json({
        message: "Authentication config error",
      });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, tokenVersion: user.tokenVersion },
      secret,
      {
        expiresIn: "1hr",
      },
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Login Successfully",
      role: user.role,
      status: user.status,
      onboardingStatus: user.onboardingStatus,
      mustChangePassword: user.mustChangePassword,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
}

export async function forgotPassword(req: Request, res: Response) {
  try {
    const { email } = req.body;

    const user = await findCustomerByEmail(email);

    if (user && user.status === "active") {
      const { token, tokenHash } = generatePasswordResetToken();

      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

      await savePasswordResetToken(user.id, tokenHash, expiresAt);

      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

      const payload: PasswordResetRequestPayload = {
        email: user.email,
        resetUrl,
      };

      eventEmitter.emit("passwordResetRequested", payload);
    }

    return successResponse(res, {
      message:
        "If an account with that email exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Failed to process password reset request",
    });
  }
}

export async function resetPassword(req: Request, res: Response) {
  try {
    const { token, password } = req.body;

    const tokenHash = hashPasswordResetToken(token);

    const resetToken = await findPasswordResetToken(tokenHash);

    if (!resetToken) {
      return errorResponse(res, {
        message: "Invalid or expired password reset link",
        statusCode: 400,
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const updated = await resetCustomerPassword(
      resetToken.customerId,
      passwordHash,
      resetToken.id,
    );

    if (!updated) {
      return errorResponse(res, {
        message: "Invalid or expired password reset link",
        statusCode: 400,
      });
    }

    return successResponse(res, {
      message: "Password reset successfully",
    });
  } catch (error) {
    console.log(error);

    return errorResponse(res, {
      message: "Failed to reset password",
    });
  }
}
