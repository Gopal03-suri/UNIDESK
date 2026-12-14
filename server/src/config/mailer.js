import nodemailer from 'nodemailer';
import { env } from './env.js';

const port = Number(env.SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port,
  secure: port === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

const sendMail = async ({ to, subject, text, html }) => {
  if (env.SMTP_HOST === 'PASTE_HERE' || env.SMTP_USER === 'PASTE_HERE') {
    const err = new Error('SMTP is not configured');
    err.status = 500;
    throw err;
  }
  await transporter.sendMail({ from: `"UniDesk" <${env.SMTP_USER}>`, to, subject, text, html });
};

export const sendOtpEmail = (to, otp) =>
  sendMail({
    to,
    subject: 'Your UniDesk Verification Code',
    text: `Your UniDesk verification code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your UniDesk verification code is <strong>${otp}</strong>. It expires in 10 minutes.</p>`,
  });

export const sendTempPasswordEmail = (to, { name, password, isReset = false }) =>
  sendMail({
    to,
    subject: isReset ? 'UniDesk Password Reset' : 'Welcome to UniDesk — Your Temporary Password',
    text: `Hi ${name}, your temporary UniDesk password is: ${password}. Please sign in and change it immediately.`,
    html: `<p>Hi ${name},</p><p>Your temporary UniDesk password is: <strong>${password}</strong></p><p>Please sign in and change your password immediately.</p>`,
  });
