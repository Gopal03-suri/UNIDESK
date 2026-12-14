const keys = [
  'VITE_API_URL',
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
];

export const env = Object.fromEntries(keys.map((k) => [k, import.meta.env[k] || 'PASTE_HERE']));

const placeholders = keys.filter((k) => env[k] === 'PASTE_HERE');
if (placeholders.length > 0) {
  console.warn(`Warning: PASTE_HERE placeholder active for: ${placeholders.join(', ')}`);
}
