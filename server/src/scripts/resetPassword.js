import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: node src/scripts/resetPassword.js <email>");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const password = randomBytes(12).toString("base64url");
const passwordHash = await bcrypt.hash(password, 12);
const user = await User.findOneAndUpdate(
  { email },
  { passwordHash, passwordChangedAt: new Date() },
);

console.log(
  user
    ? `Temporary password for ${email}: ${password}`
    : "No user with that email",
);
await mongoose.disconnect();
