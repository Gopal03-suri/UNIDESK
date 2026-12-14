import { initializeApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { env } from './env';

const isConfigured =
  env.VITE_FIREBASE_API_KEY !== 'PASTE_HERE' &&
  env.VITE_FIREBASE_AUTH_DOMAIN !== 'PASTE_HERE' &&
  env.VITE_FIREBASE_PROJECT_ID !== 'PASTE_HERE' &&
  env.VITE_FIREBASE_APP_ID !== 'PASTE_HERE';

const app = isConfigured
  ? initializeApp({
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    })
  : null;

export const auth = app ? getAuth(app) : null;

const errorMessages = {
  'auth/invalid-phone-number': 'Enter a valid phone number with country code (e.g. +919876543210).',
  'auth/too-many-requests': 'Too many attempts. Please wait a few minutes and try again.',
  'auth/quota-exceeded': 'SMS quota exceeded. Please try email verification instead.',
  'auth/captcha-check-failed': 'Verification check failed. Refresh and try again.',
  'auth/invalid-verification-code': 'Incorrect OTP code. Please check and try again.',
  'auth/code-expired': 'OTP has expired. Please request a new code.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
};

export const friendlyFirebaseError = (err) =>
  errorMessages[err?.code] || err?.message || 'Verification failed. Please try again.';

export const sendPhoneOtp = async (phone, containerId = 'recaptcha-container') => {
  if (!auth) throw new Error('Firebase is not configured. Add Firebase keys to .env.');
  if (window.recaptchaVerifier) {
    window.recaptchaVerifier.clear();
    window.recaptchaVerifier = null;
  }
  window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
  try {
    return await signInWithPhoneNumber(auth, phone, window.recaptchaVerifier);
  } catch (err) {
    window.recaptchaVerifier?.clear();
    window.recaptchaVerifier = null;
    throw new Error(friendlyFirebaseError(err));
  }
};
