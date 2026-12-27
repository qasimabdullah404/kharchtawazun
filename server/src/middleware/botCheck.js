export async function botCheck(req, res, next) {
  const { website, turnstileToken } = req.body ?? {};

  // "website" is a hidden field: people leave it empty, many bots fill it
  if (website || typeof turnstileToken !== "string" || !turnstileToken) {
    return res.status(400).json({ message: "Bot check failed" });
  }

  let result;
  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({
          secret: process.env.TURNSTILE_SECRET_KEY ?? "",
          response: turnstileToken,
          remoteip: req.ip,
        }),
        signal: AbortSignal.timeout(5000),
      },
    );
    result = await response.json();
  } catch {
    return res
      .status(503)
      .json({ message: "Bot check unavailable, try again" });
  }

  if (!result.success)
    return res.status(400).json({ message: "Bot check failed" });
  next();
}
