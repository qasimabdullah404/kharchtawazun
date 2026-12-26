import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ message: "Not authenticated" });
  }
}
