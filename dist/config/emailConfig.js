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
exports.sendResetPasswordLinkToEmail = exports.sendVerificationToEmail = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const transporter = nodemailer_1.default.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});
transporter.verify((error, success) => {
    if (error) {
        console.log('Gmail service is not ready to send the email. Please check the email configuration.', error);
    }
    else {
        console.log('Gmail service is ready to send emails.');
    }
});
const sendEmail = (to, subject, body) => __awaiter(void 0, void 0, void 0, function* () {
    yield transporter.sendMail({
        from: `"Your BookKart" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html: body,
    });
});
exports.sendEmail = sendEmail;
const sendVerificationToEmail = (to, token) => __awaiter(void 0, void 0, void 0, function* () {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
    const html = `<h1>Welcome to your BookKart! Verify Your Email</h1>
    <p>Thankyou for registerin. Please click link below to verify your email address:</p>
    <a href="${verificationUrl}">Verify Email Here!</a>
    <p>If you didn't requeset this or already verified, please ignore this email</p>
    `;
    yield (0, exports.sendEmail)(to, 'Please Verify Your Email to Access your BookKart', html);
});
exports.sendVerificationToEmail = sendVerificationToEmail;
const sendResetPasswordLinkToEmail = (to, token) => __awaiter(void 0, void 0, void 0, function* () {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    const html = `<h1>Welcome to your BookKart! Reset Your Password</h1>
    <p>You have requested to reset your password. Click the link below to set a new password:</p>
    <a href="${resetUrl}">Reset Password Here!</a>
    <p>If you didn't requeset, please ignore this email and password will remain unchanged</p>
    `;
    yield (0, exports.sendEmail)(to, 'Please reset your password', html);
});
exports.sendResetPasswordLinkToEmail = sendResetPasswordLinkToEmail;
