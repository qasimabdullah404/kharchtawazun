import { Router } from "express";
import { isValidObjectId } from "mongoose";
import Expense from "../models/Expense.js";
import Category from "../models/Category.js";
import Budget from "../models/Budget.js";
import { requireAuth } from "../middleware/auth.js";
import { toMinor, fromMinor } from "../utils/money.js";
import { isDate } from "../utils/date.js";

const router = Router();
router.use(requireAuth);

const toJson = (e) => ({
  id: e.id,
  categoryId: e.category.toString(),
  amount: fromMinor(e.amountMinor),
  currency: e.currency,
  date: e.date.toISOString().slice(0, 10),
  note: e.note,
});

const fail = (message) => {
  throw Object.assign(new Error(message), { status: 400 });
};

async function parseExpense(body = {}, user) {
  const { categoryId, amount, date, note = "" } = body;

  if (typeof amount !== "number" || !(amount >= 0.01 && amount <= 1e12)) {
    fail("amount must be a positive number");
  }
  if (!isDate(date)) fail("date must be YYYY-MM-DD");
  if (typeof note !== "string" || note.length > 200)
    fail("note must be up to 200 characters");
  if (
    !isValidObjectId(categoryId) ||
    !(await Category.exists({ _id: categoryId, user }))
  ) {
    fail("Unknown category");
  }

  const budget = await Budget.findOne({ user });
  if (!budget) fail("Set up your budget first");
  if (new Date(date) < budget.startDate)
    fail("date is before the budget start date");

  return {
    category: categoryId,
    amountMinor: toMinor(amount),
    currency: budget.currency,
    date,
    note,
  };
}

router.get("/", async (req, res) => {
  const { categoryId, from, to } = req.query;
  const filter = { user: req.userId };

  if (categoryId !== undefined) {
    if (!isValidObjectId(categoryId)) fail("Invalid categoryId");
    filter.category = categoryId;
  }
  if (from !== undefined) {
    if (!isDate(from)) fail("Invalid from date");
    filter.date = { $gte: from };
  }
  if (to !== undefined) {
    if (!isDate(to)) fail("Invalid to date");
    filter.date = { ...filter.date, $lte: to };
  }

  const expenses = await Expense.find(filter)
    .sort({ date: -1, createdAt: -1 })
    .limit(500);
  res.json({ expenses: expenses.map(toJson) });
});

router.post("/", async (req, res) => {
  const data = await parseExpense(req.body, req.userId);
  const expense = await Expense.create({ ...data, user: req.userId });
  res.status(201).json({ expense: toJson(expense) });
});

router.put("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) fail("Invalid id");
  const data = await parseExpense(req.body, req.userId);
  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    data,
    { new: true, runValidators: true },
  );
  if (!expense) return res.status(404).json({ message: "Expense not found" });
  res.json({ expense: toJson(expense) });
});

router.delete("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) fail("Invalid id");
  const deleted = await Expense.findOneAndDelete({
    _id: req.params.id,
    user: req.userId,
  });
  if (!deleted) return res.status(404).json({ message: "Expense not found" });
  res.status(204).end();
});

export default router;
