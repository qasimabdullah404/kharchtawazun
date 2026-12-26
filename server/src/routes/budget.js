import { Router } from "express";
import Budget from "../models/Budget.js";
import { requireAuth } from "../middleware/auth.js";
import { CURRENCIES, toMinor, fromMinor } from "../utils/money.js";
import { isDate } from "../utils/date.js";
import { currentIndex, cycleRange } from "../utils/cycle.js";

const router = Router();
router.use(requireAuth);

const toJson = (b) => ({
  startDate: b.startDate.toISOString().slice(0, 10),
  total: fromMinor(b.totalMinor),
  currency: b.currency,
});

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

  const budget =
    (await Budget.findOne({ user: req.userId })) ??
    new Budget({ user: req.userId });
  const isNew = budget.isNew;

  // keep the old total for past cycles (budgets saved before this change)
  if (!isNew && budget.history.length === 0) {
    budget.history.push({
      from: budget.startDate,
      totalMinor: budget.totalMinor,
    });
  }

  budget.set({ startDate, totalMinor: toMinor(total), currency });
  const from = isNew
    ? budget.startDate
    : cycleRange(budget.startDate, currentIndex(budget.startDate)).from;
  budget.history = [
    ...budget.history.filter((h) => h.from < from),
    { from, totalMinor: budget.totalMinor },
  ];

  await budget.save();
  res.json({ budget: toJson(budget) });
});

export default router;
