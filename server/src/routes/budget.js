import { Router } from "express";
import Budget from "../models/Budget.js";
import { requireAuth } from "../middleware/auth.js";
import { CURRENCIES, toMinor, fromMinor } from "../utils/money.js";

const router = Router();
router.use(requireAuth);

const toJson = (b) => ({
  startDate: b.startDate.toISOString().slice(0, 10),
  total: fromMinor(b.totalMinor),
  currency: b.currency,
});

// accepts only real dates written as YYYY-MM-DD
const isDate = (s) => {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
};

router.get("/", async (req, res) => {
  const budget = await Budget.findOne({ user: req.userId });
  res.json({ budget: budget && toJson(budget) });
});

router.put("/", async (req, res) => {
  const { startDate, total, currency = "PKR" } = req.body ?? {};

  if (!isDate(startDate)) {
    return res.status(400).json({ message: "startDate must be YYYY-MM-DD" });
  }
  if (typeof total !== "number" || !(total >= 0.01 && total <= 1e12)) {
    return res.status(400).json({ message: "total must be a positive number" });
  }
  if (!CURRENCIES.includes(currency)) {
    return res.status(400).json({ message: "Unsupported currency" });
  }

  const budget = await Budget.findOneAndUpdate(
    { user: req.userId },
    { startDate, totalMinor: toMinor(total), currency },
    { upsert: true, new: true, runValidators: true },
  );
  res.json({ budget: toJson(budget) });
});

export default router;
