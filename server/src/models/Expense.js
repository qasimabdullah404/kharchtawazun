import mongoose from "mongoose";
import { CURRENCIES } from "../utils/money.js";

const { ObjectId } = mongoose.Schema.Types;

const expenseSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: "User", required: true },
    category: { type: ObjectId, ref: "Category", required: true },
    amountMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, enum: CURRENCIES, required: true },
    date: { type: Date, required: true },
    note: { type: String, trim: true, maxlength: 200, default: "" },
  },
  { timestamps: true },
);

expenseSchema.index({ user: 1, date: -1 });

export default mongoose.model("Expense", expenseSchema);
