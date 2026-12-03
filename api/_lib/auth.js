const crypto = require("node:crypto");

const COOKIE = "gvhss_admin_session";
const MAX_AGE = 8 * 60 * 60;

function sign(value) {
  return crypto.createHmac("sha256", process.env.ADMIN_SESSION_SECRET || "")
    .update(value).digest("base64url");
}

function createSession() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return payload + "." + sign(payload);
}

function validSession(req) {
  const raw = req.headers.cookie || "";
  const item = raw.split(";").map(v => v.trim()).find(v => v.startsWith(COOKIE + "="));
  if (!item || !process.env.ADMIN_SESSION_SECRET) return false;
  const token = decodeURIComponent(item.slice(COOKIE.length + 1));
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const expected = sign(parts[0]);
  const a = Buffer.from(parts[1]);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try { return JSON.parse(Buffer.from(parts[0], "base64url").toString()).exp > Date.now(); }
  catch { return false; }
}

function setCookie(res, value, maxAge = MAX_AGE) {
  res.setHeader("Set-Cookie", `${COOKIE}=${value}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`);
}

module.exports = { createSession, validSession, setCookie, COOKIE };
