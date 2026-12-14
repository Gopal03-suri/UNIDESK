import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  PORT: z.string().min(1),
  CLIENT_URL: z.string().min(1),
  MONGO_URI: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_CLIENT_EMAIL: z.string().min(1),
  FIREBASE_PRIVATE_KEY: z.string().min(1),
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.string().min(1),
  SMTP_USER: z.string().min(1),
  SMTP_PASS: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().min(1).default('PASTE_YOUR_API_KEY_HERE'),
  CHATBOT_MODEL: z.string().min(1).default('claude-haiku-5-5'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const missing = parsed.error.issues.map((i) => i.path.join('.')).join(', ');
  throw new Error(`Missing environment variable(s): ${missing}`);
}

const data = {
  ...parsed.data,
  FIREBASE_PRIVATE_KEY: parsed.data.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
};

const placeholders = Object.entries(data)
  .filter(([, value]) => typeof value === 'string' && value.startsWith('PASTE_'))
  .map(([key]) => key);

if (placeholders.length > 0) {
  console.warn(`Warning: PASTE_HERE placeholder active for: ${placeholders.join(', ')}`);
}

export const env = data;
