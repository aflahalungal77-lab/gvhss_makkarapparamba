const crypto = require("node:crypto");
const { createSession, setCookie } = require("../_lib/auth");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !process.env.ADMIN_SESSION_SECRET) return res.status(503).json({ error: "Admin login is not configured on the server." });
  const supplied = String((req.body || {}).password || "");
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return res.status(401).json({ error: "Incorrect password." });
  setCookie(res, createSession());
  return res.status(200).json({ ok: true });
};
