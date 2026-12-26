import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({ message: "Not authenticated" });
  }

  if (!(await User.exists({ _id: payload.sub }))) {
    return res.status(401).json({ message: "Not authenticated" });
  }
  req.userId = payload.sub;
  next();
}
