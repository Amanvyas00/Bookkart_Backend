import { Request, Response } from "express";
import User from "../models/User";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { response } from "../utils/responseHandler";
import {
  sendResetPasswordLinkToEmail,
  sendVerificationToEmail,
} from "../config/emailConfig";
import { generateToken } from "../utils/generateToken";

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, agreeTerms } = req.body;
    console.log("req.body", req.body);

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return response(res, 400, "User already exists");
    }

    const verificationToken = crypto.randomBytes(20).toString("hex");
    const user = new User({
      name,
      email,
      password,
      agreeTerms,
      verificationToken,
    });
    await user.save();

    const result = await sendVerificationToEmail(user.email, verificationToken);

    return response(
      res,
      200,
      "User registration successful, Please check your email box to verify your account"
    );
  } catch (error) {
    console.log(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    console.log(token);
    const user = await User.findOne({ verificationToken: token });
    console.log("User found:", user);
    if (!user) {
      return response(res, 400, "Invalid or expired verification token");
    }

    user.isVerified = true;
    user.verificationToken = undefined;

    const accessToken = generateToken(user); // if it fails in some condition it changed   const accessToken = generateToken(user.toObject());
    res.cookie("access_token", accessToken, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    });

    await user.save();
    return response(res, 200, "Email Verified Successfully");
  } catch (error) {
    console.log(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return response(res, 400, "User not found");
    }

    user.isVerified = true;
    user.verificationToken = undefined;

    // check password
    const isMatch = await bcrypt.compare(password, user.password || "");
    if (!isMatch) {
      return response(res, 400, "Invalid password");
    }

    const accessToken = generateToken(user.toObject());
    res.cookie("access_token", accessToken, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    });

    return response(res, 200, "User logged in successfully", {
      user: { name: user.name, email: user.email },
      token: accessToken,
    });
  } catch (error) {
    console.log(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email });
    if (!user) {
      return response(res, 400, "No Account found with this email address");
    }
    const resetPasswordToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpires = new Date(Date.now() + 3600000);
    await user.save();

    await sendResetPasswordLinkToEmail(user.email, resetPasswordToken);

    return response(
      res,
      200,
      "A password reset link has been sent to your email address"
    );
  } catch (error) {
    console.log(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return response(res, 400, "Invalid or expired password reset token");
    }

    user.password = password;

    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save(); // The pre-save hook will hash it automatically ✅

    return response(res, 200, "Password reset successfully");
  } catch (error) {
    console.log(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};


export const logout = async (req: Request, res: Response) => {
  try {
    res.clearCookie("access_token", {
      httpOnly: true,
    });
    return response(res, 200, "Successfully Logged Out");
  } catch (error) {
    console.log(error);
    return response(res, 200, "Internal Server Error, Please Try Again");
  }
};

export const checkUserAuth = async (req: Request, res: Response) => {
  try {
    const userId = req?.id;
    if (!userId) {
      return response(
        res,
        400,
        "Unauthenticated, Please login to access our data"
      );
    }
    const user = await User.findById(userId).select(
      "-password -verificationToken -resetPasswordToken -resetPasswordExpires"
    );
    if (!user) {
      return response(res, 403, "User Not Found");
    }
    return response(res, 201, "User retrived successfully", user);
  }catch (error) {
    console.log(error);
    return response(res, 200, "Internal Server Error, Please Try Again");
  }
};
