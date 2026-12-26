import { Router } from "express";
import { Types } from "mongoose";
import Budget from "../models/Budget.js";
import Category from "../models/Category.js";
import Expense from "../models/Expense.js";
import { requireAuth } from "../middleware/auth.js";
import { fromMinor } from "../utils/money.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res) => {
  const budget = await Budget.findOne({ user: req.userId });
  if (!budget) return res.json({ summary: null });

  const rows = await Expense.aggregate([
    {
      $match: {
        // aggregate() doesn't convert strings to ObjectId for us
        user: new Types.ObjectId(req.userId),
        currency: budget.currency,
        date: { $gte: budget.startDate },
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
      startDate: budget.startDate.toISOString().slice(0, 10),
      total: fromMinor(budget.totalMinor),
      spent: fromMinor(spentMinor),
      remaining: fromMinor(budget.totalMinor - spentMinor), // negative if overspent
      percentUsed: Math.round((spentMinor / budget.totalMinor) * 100),
      byCategory: rows.map((r) => ({
        categoryId: r._id.toString(),
        name: names.get(r._id.toString()),
        spent: fromMinor(r.spentMinor),
      })),
    },
  });
});

export default router;
