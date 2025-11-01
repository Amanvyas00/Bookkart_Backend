import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

transporter.verify((error, success) => {
  if (error) {
    console.log('Gmail service is not ready to send the email. Please check the email configuration.', error);
  } else {
    console.log('Gmail service is ready to send emails.');
  }
});

export const sendEmail = async (to: string, subject: string, body: string) => {
  
    await transporter.sendMail({
      from: `"Your BookKart" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: body,
    });
  } 

  export const sendVerificationToEmail = async(to:string,token:string) => {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`
    const html = `<h1>Welcome to your BookKart! Verify Your Email</h1>
    <p>Thankyou for registerin. Please click link below to verify your email address:</p>
    <a href="${verificationUrl}">Verify Email Here!</a>
    <p>If you didn't requeset this or already verified, please ignore this email</p>
    `
    await sendEmail(to, 'Please Verify Your Email to Access your BookKart',html)
  }



   export const sendResetPasswordLinkToEmail = async(to:string,token:string) => {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`
    const html = `<h1>Welcome to your BookKart! Reset Your Password</h1>
    <p>You have requested to reset your password. Click the link below to set a new password:</p>
    <a href="${resetUrl}">Reset Password Here!</a>
    <p>If you didn't requeset, please ignore this email and password will remain unchanged</p>
    `
    await sendEmail(to, 'Please reset your password',html)
  }