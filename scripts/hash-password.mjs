// Generates the OWNER_PASSWORD_HASH value for .env.local.
// Usage: npm run hash-password -- "your-strong-password"
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];

if (!password || password.length < 8) {
  console.error('Usage: npm run hash-password -- "your-password" (minimum 8 characters)');
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");

// Colons, not dollar signs, because env loaders expand "$" as a variable reference.
console.log(`OWNER_PASSWORD_HASH=scrypt:${salt}:${hash}`);
