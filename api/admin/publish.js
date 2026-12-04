const crypto = require("node:crypto");
const { validSession } = require("../_lib/auth");
const OWNER = "aflahalungal77-lab";
const REPO = "gvhss_makkarapparamba";
const BRANCH = "main";
const API = "https://api.github.com";

async function github(path, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: { Authorization: "Bearer " + process.env.GITHUB_TOKEN, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "GitHub publishing failed (" + response.status + ").");
  return body;
}
async function putFile(path, bytes, message, sha) {
  const payload = { message, content: Buffer.from(bytes).toString("base64"), branch: BRANCH };
  if (sha) payload.sha = sha;
  return github("/repos/" + OWNER + "/" + REPO + "/contents/" + path, { method: "PUT", body: JSON.stringify(payload) });
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!validSession(req)) return res.status(401).json({ error: "Please log in again." });
  if (!process.env.GITHUB_TOKEN) return res.status(503).json({ error: "Publishing is not configured yet. Add GITHUB_TOKEN to this Vercel project." });
  try {
    const body = req.body || {};
    const content = body.content;
    if (!content || typeof content !== "object") return res.status(400).json({ error: "Missing website content." });
    const uploads = Array.isArray(body.uploads) ? body.uploads : [];
    if (uploads.length > 15) return res.status(400).json({ error: "Upload up to 15 images at a time." });
    const totalUploadChars = uploads.reduce((sum, file) => sum + String(file.data || "").length, 0);
    if (totalUploadChars > 4_000_000) return res.status(413).json({ error: "Please publish fewer or smaller images at a time (about 3 MB total per save)." });
    const imagePaths = {};
    const galleryAdded = [];
    for (const file of uploads) {
      const type = String(file.type || "");
      const ext = ({ "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp" })[type];
      if (!ext || typeof file.data !== "string" || file.data.length > 4_200_000) return res.status(400).json({ error: "Use JPG, PNG or WebP images up to 5 MB before automatic optimization." });
      const bytes = Buffer.from(file.data, "base64");
      if (bytes.length > 3 * 1024 * 1024) return res.status(400).json({ error: "Each optimized image must be under 3 MB." });
      const name = crypto.randomUUID() + "." + ext;
      const path = "assets/images/" + (file.key ? "managed/" : "gallery/") + name;
      await putFile(path, bytes, "Admin: upload school website image " + name);
      const publicPath = "/" + path;
      if (["hero","welcome","about"].includes(file.key)) imagePaths[file.key] = publicPath;
      else galleryAdded.push(publicPath);
    }
    content.images = content.images || {};
    Object.assign(content.images, imagePaths);
    content.gallery = [...(Array.isArray(content.gallery) ? content.gallery : []), ...galleryAdded];
    const endpoint = "/repos/" + OWNER + "/" + REPO + "/contents/data/site-content.json?ref=" + BRANCH;
    let sha;
    try { sha = (await github(endpoint)).sha; } catch (error) { if (!String(error.message).includes("Not Found")) throw error; }
    await putFile("data/site-content.json", JSON.stringify(content, null, 2), "Admin: publish school website content", sha);
    return res.status(200).json({ ok: true, content, imagePaths, message: "Changes saved. Vercel will publish the updated website shortly." });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Could not publish changes." });
  }
};
