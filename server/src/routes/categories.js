import { Router } from "express";
import { isValidObjectId } from "mongoose";
import Category from "../models/Category.js";
import { requireAuth } from "../middleware/auth.js";
import Expense from "../models/Expense.js";

const DEFAULTS = [
  "Groceries",
  "Shopping",
  "Transport",
  "Utilities",
  "Dining Out",
  "Health",
];

const router = Router();
router.use(requireAuth);

const toJson = (c) => ({ id: c.id, name: c.name, isDefault: c.isDefault });
const cleanName = (v) => (typeof v === "string" ? v.trim() : "");
const validName = (n) => n.length >= 1 && n.length <= 30;

async function seedDefaults(user) {
  if (await Category.exists({ user })) return;
  await Category.bulkWrite(
    DEFAULTS.map((name) => ({
      updateOne: {
        filter: { user, name },
        update: { $setOnInsert: { isDefault: true } },
        upsert: true,
      },
    })),
  );
}

function handleDuplicate(err, res) {
  if (err.code !== 11000) throw err;
  res.status(409).json({ message: "Category already exists" });
}

router.get("/", async (req, res) => {
  await seedDefaults(req.userId);
  const categories = await Category.find({ user: req.userId }).sort({
    name: 1,
  });
  res.json({ categories: categories.map(toJson) });
});

router.post("/", async (req, res) => {
  const name = cleanName(req.body?.name);
  if (!validName(name))
    return res.status(400).json({ message: "Name must be 1-30 characters" });

  try {
    await seedDefaults(req.userId);
    const category = await Category.create({ user: req.userId, name });
    res.status(201).json({ category: toJson(category) });
  } catch (err) {
    handleDuplicate(err, res);
  }
});

router.patch("/:id", async (req, res) => {
  const name = cleanName(req.body?.name);
  if (!isValidObjectId(req.params.id) || !validName(name)) {
    return res.status(400).json({ message: "Invalid id or name" });
  }

  try {
    const category = await Category.findOneAndUpdate(
      { _id: req.params.id, user: req.userId, isDefault: false },
      { name },
      { new: true },
    );
    if (!category)
      return res.status(404).json({ message: "Custom category not found" });
    res.json({ category: toJson(category) });
  } catch (err) {
    handleDuplicate(err, res);
  }
});

router.delete("/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id))
    return res.status(400).json({ message: "Invalid id" });

  if (await Expense.exists({ user: req.userId, category: req.params.id })) {
    return res
      .status(409)
      .json({ message: "Category has expenses; move or delete them first" });
  }

  const deleted = await Category.findOneAndDelete({
    _id: req.params.id,
    user: req.userId,
    isDefault: false,
  });
  if (!deleted)
    return res.status(404).json({ message: "Custom category not found" });
  res.status(204).end();
});

export default router;
