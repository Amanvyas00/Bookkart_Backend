"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkUserAuth = exports.logout = exports.resetPassword = exports.forgotPassword = exports.login = exports.verifyEmail = exports.register = void 0;
const User_1 = __importDefault(require("../models/User"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const crypto_1 = __importDefault(require("crypto"));
const responseHandler_1 = require("../utils/responseHandler");
const emailConfig_1 = require("../config/emailConfig");
const generateToken_1 = require("../utils/generateToken");
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { name, email, password, agreeTerms } = req.body;
        console.log("req.body", req.body);
        const existingUser = yield User_1.default.findOne({ email });
        if (existingUser) {
            return (0, responseHandler_1.response)(res, 400, "User already exists");
        }
        const verificationToken = crypto_1.default.randomBytes(20).toString("hex");
        const user = new User_1.default({
            name,
            email,
            password,
            agreeTerms,
            verificationToken,
        });
        yield user.save();
        const result = yield (0, emailConfig_1.sendVerificationToEmail)(user.email, verificationToken);
        return (0, responseHandler_1.response)(res, 200, "User registration successful, Please check your email box to verify your account");
    }
    catch (error) {
        console.log(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.register = register;
const verifyEmail = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { token } = req.params;
        console.log(token);
        const user = yield User_1.default.findOne({ verificationToken: token });
        console.log("User found:", user);
        if (!user) {
            return (0, responseHandler_1.response)(res, 400, "Invalid or expired verification token");
        }
        user.isVerified = true;
        user.verificationToken = undefined;
        const accessToken = (0, generateToken_1.generateToken)(user); // if it fails in some condition it changed   const accessToken = generateToken(user.toObject());
        res.cookie("access_token", accessToken, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
        });
        yield user.save();
        return (0, responseHandler_1.response)(res, 200, "Email Verified Successfully");
    }
    catch (error) {
        console.log(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.verifyEmail = verifyEmail;
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        const user = yield User_1.default.findOne({ email });
        if (!user) {
            return (0, responseHandler_1.response)(res, 400, "User not found");
        }
        user.isVerified = true;
        user.verificationToken = undefined;
        // check password
        const isMatch = yield bcrypt_1.default.compare(password, user.password || "");
        if (!isMatch) {
            return (0, responseHandler_1.response)(res, 400, "Invalid password");
        }
        const accessToken = (0, generateToken_1.generateToken)(user.toObject());
        res.cookie("access_token", accessToken, {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000,
        });
        return (0, responseHandler_1.response)(res, 200, "User logged in successfully", {
            user: { name: user.name, email: user.email },
            token: accessToken,
        });
    }
    catch (error) {
        console.log(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.login = login;
const forgotPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        const user = yield User_1.default.findOne({ email: email });
        if (!user) {
            return (0, responseHandler_1.response)(res, 400, "No Account found with this email address");
        }
        const resetPasswordToken = crypto_1.default.randomBytes(20).toString("hex");
        user.resetPasswordToken = resetPasswordToken;
        user.resetPasswordExpires = new Date(Date.now() + 3600000);
        yield user.save();
        yield (0, emailConfig_1.sendResetPasswordLinkToEmail)(user.email, resetPasswordToken);
        return (0, responseHandler_1.response)(res, 200, "A password reset link has been sent to your email address");
    }
    catch (error) {
        console.log(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.forgotPassword = forgotPassword;
const resetPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { token } = req.params;
        const { password } = req.body;
        const user = yield User_1.default.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });
        if (!user) {
            return (0, responseHandler_1.response)(res, 400, "Invalid or expired password reset token");
        }
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        yield user.save(); // The pre-save hook will hash it automatically ✅
        return (0, responseHandler_1.response)(res, 200, "Password reset successfully");
    }
    catch (error) {
        console.log(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.resetPassword = resetPassword;
const logout = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        res.clearCookie("access_token", {
            httpOnly: true,
        });
        return (0, responseHandler_1.response)(res, 200, "Successfully Logged Out");
    }
    catch (error) {
        console.log(error);
        return (0, responseHandler_1.response)(res, 200, "Internal Server Error, Please Try Again");
    }
});
exports.logout = logout;
const checkUserAuth = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req === null || req === void 0 ? void 0 : req.id;
        if (!userId) {
            return (0, responseHandler_1.response)(res, 400, "Unauthenticated, Please login to access our data");
        }
        const user = yield User_1.default.findById(userId).select("-password -verificationToken -resetPasswordToken -resetPasswordExpires");
        if (!user) {
            return (0, responseHandler_1.response)(res, 403, "User Not Found");
        }
        return (0, responseHandler_1.response)(res, 201, "User retrived successfully", user);
    }
    catch (error) {
        console.log(error);
        return (0, responseHandler_1.response)(res, 200, "Internal Server Error, Please Try Again");
    }
});
exports.checkUserAuth = checkUserAuth;
