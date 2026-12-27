import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import Budget from "../models/Budget.js";
import Category from "../models/Category.js";
import Expense from "../models/Expense.js";
import { botCheck } from "../middleware/botCheck.js";

const signupLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5 });
const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
});

function sendSession(res, user, status = 200) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
  res
    .cookie("token", token, { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 })
    .status(status)
    .json({ user: { id: user.id, name: user.name, email: user.email } });
}

const isText = (v) => typeof v === "string" && v.trim().length > 0;

router.post("/register", signupLimiter, botCheck, async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (![name, email, password].every(isText)) {
    return res
      .status(400)
      .json({ message: "Name, email and password are required" });
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Password must be 8 to 72 bytes" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });
    sendSession(res, user, 201);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already registered" });
    }
    throw err;
  }
});

router.post("/login", limiter, async (req, res) => {
  const { email, password } = req.body ?? {};
  if (![email, password].every(isText)) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+passwordHash",
  );
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok)
    return res.status(401).json({ message: "Invalid email or password" });

  sendSession(res, user);
});

router.post("/logout", (req, res) => {
  res.clearCookie("token", cookieOptions()).status(204).end();
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) return res.status(401).json({ message: "Not authenticated" });
  res.json({ user: { id: user.id, name: user.name, email: user.email } });
});

router.delete("/me", limiter, requireAuth, async (req, res) => {
  const { password } = req.body ?? {};
  const user = await User.findById(req.userId).select("+passwordHash");
  if (
    !isText(password) ||
    !(await bcrypt.compare(password, user.passwordHash))
  ) {
    return res.status(400).json({ message: "Wrong password" });
  }

  for (const Model of [Expense, Category, Budget]) {
    await Model.deleteMany({ user: user._id });
  }
  await user.deleteOne();
  res.clearCookie("token", cookieOptions()).status(204).end();
});

router.put("/password", limiter, requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (![currentPassword, newPassword].every(isText)) {
    return res.status(400).json({ message: "Both passwords are required" });
  }
  if (newPassword.length < 8 || Buffer.byteLength(newPassword) > 72) {
    return res.status(400).json({ message: "Password must be 8 to 72 bytes" });
  }

  const user = await User.findById(req.userId).select("+passwordHash");
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
    return res.status(400).json({ message: "Current password is wrong" });
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordChangedAt = new Date();
  await user.save();
  sendSession(res, user); // keeps this device logged in
});

export default router;
