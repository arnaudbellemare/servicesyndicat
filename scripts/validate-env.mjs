#!/usr/bin/env node

const required = [
  "VITE_SUPABASE_URL",
  "VITE_SUPABASE_ANON_KEY"
];

const optional = [
  "VITE_USER_PORTAL_URL",
  "VITE_MANAGER_PORTAL_URL"
];

const forbiddenClientSecrets = [
  "VITE_SENDGRID_API_KEY",
  "VITE_SUPABASE_SERVICE_ROLE_KEY",
  "VITE_PLAID_SECRET",
  "VITE_STRIPE_SECRET_KEY",
  "VITE_DOCUSIGN_PRIVATE_KEY"
];

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

let failed = 0;

for (const key of required) {
  const value = process.env[key];
  if (!value) {
    console.error(`Missing required env var: ${key}`);
    failed++;
    continue;
  }

  if (key.endsWith("_URL") && !isValidUrl(value)) {
    console.error(`Invalid URL value for ${key}`);
    failed++;
    continue;
  }

  if (key.endsWith("_KEY") && value.length < 20) {
    console.error(`Invalid key value for ${key}`);
    failed++;
  }
}

for (const key of optional) {
  const value = process.env[key];
  if (value && key.endsWith("_URL") && !isValidUrl(value)) {
    console.error(`Invalid optional URL value for ${key}`);
    failed++;
  }
}

for (const key of forbiddenClientSecrets) {
  if (process.env[key]) {
    console.error(`Forbidden client env var detected: ${key}`);
    failed++;
  }
}

if (failed > 0) process.exit(1);
console.log("Environment validation passed.");
