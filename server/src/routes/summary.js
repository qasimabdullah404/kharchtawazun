import { Router } from "express";
import { Types } from "mongoose";
import Budget from "../models/Budget.js";
import Category from "../models/Category.js";
import Expense from "../models/Expense.js";
import { requireAuth } from "../middleware/auth.js";
import { fromMinor } from "../utils/money.js";
import { currentIndex, cycleRange } from "../utils/cycle.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const budget = await Budget.findOne({ user: req.userId });
  if (!budget) return res.json({ summary: null });

  const current = currentIndex(budget.startDate);
  const asked = Number(req.query.cycle ?? current);
  const index =
    Number.isInteger(asked) && asked >= 0 && asked <= current ? asked : current;
  const { from, to } = cycleRange(budget.startDate, index);
  const past =
    budget.history.filter((h) => h.from <= from).at(-1) ?? budget.history[0];
  const totalMinor = past?.totalMinor ?? budget.totalMinor;

  const rows = await Expense.aggregate([
    {
      $match: {
        // aggregate() doesn't convert strings to ObjectId for us
        user: new Types.ObjectId(req.userId),
        currency: budget.currency,
        date: { $gte: from, $lte: to },
      },
    },
    { $group: { _id: "$category", spentMinor: { $sum: "$amountMinor" } } },
    { $sort: { spentMinor: -1 } },
  ]);

  const categories = await Category.find({ user: req.userId });
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const spentMinor = rows.reduce((sum, r) => sum + r.spentMinor, 0);

  res.json({
    summary: {
      currency: budget.currency,
      cycle: {
        index,
        current,
        from: from.toISOString().slice(0, 10),
        to: to.toISOString().slice(0, 10),
      },
      startDate: budget.startDate.toISOString().slice(0, 10),
      total: fromMinor(totalMinor),
      spent: fromMinor(spentMinor),
      remaining: fromMinor(totalMinor - spentMinor), // negative if overspent
      percentUsed: Math.round((spentMinor / totalMinor) * 100),
      byCategory: rows.map((r) => ({
        categoryId: r._id.toString(),
        name: names.get(r._id.toString()),
        spent: fromMinor(r.spentMinor),
      })),
    },
  });
});

export default router;
