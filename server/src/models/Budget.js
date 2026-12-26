import mongoose from "mongoose";
import { CURRENCIES } from "../utils/money.js";

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    startDate: { type: Date, required: true },
    totalMinor: { type: Number, required: true, min: 1 },
    currency: { type: String, enum: CURRENCIES, default: "PKR" },
    history: [{ _id: false, from: Date, totalMinor: Number }],
  },
  { timestamps: true },
);

export default mongoose.model("Budget", budgetSchema);
