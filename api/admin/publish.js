const crypto = require("node:crypto");
const { validSession } = require("../_lib/auth");

const OWNER = "aflahalungal77-lab";
const REPO = "gvhss_makkarapparamba";
const BRANCH = "main";
const API = "https://api.github.com";

async function github(path, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      Authorization: "Bearer " + process.env.GITHUB_TOKEN,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || "GitHub publishing failed (" + response.status + ").");
  return body;
}

async function putFile(path, content, message, sha) {
  const payload = { message, content: Buffer.from(content).toString("base64"), branch: BRANCH };
  if (sha) payload.sha = sha;
  return github("/repos/" + OWNER + "/" + REPO + "/contents/" + path, {
    method: "PUT", body: JSON.stringify(payload)
  });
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
    if (uploads.length > 12) return res.status(400).json({ error: "Upload up to 12 photos at a time." });

    const uploaded = [];
    for (const file of uploads) {
      const type = String(file.type || "");
      const ext = ({ "image/jpeg":"jpg", "image/png":"png", "image/webp":"webp" })[type];
      if (!ext || typeof file.data !== "string" || file.data.length > 4_200_000) {
        return res.status(400).json({ error: "Use JPG, PNG or WebP images under 3 MB each." });
      }
      const safeName = crypto.randomUUID() + "." + ext;
      const path = "assets/images/gallery/" + safeName;
      await putFile(path, Buffer.from(file.data, "base64"), "Admin: add gallery photo " + safeName);
      uploaded.push("/" + path);
    }

    content.gallery = [...(Array.isArray(content.gallery) ? content.gallery : []), ...uploaded];
    const dataPath = "/repos/" + OWNER + "/" + REPO + "/contents/data/site-content.json?ref=" + BRANCH;
    let sha;
    try { sha = (await github(dataPath)).sha; } catch (error) {
      if (!String(error.message).includes("Not Found")) throw error;
    }
    await putFile("data/site-content.json", JSON.stringify(content, null, 2), "Admin: update school website content", sha);
    return res.status(200).json({ ok: true, uploaded, message: "Changes saved to GitHub. The website will update after Vercel finishes deploying." });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Could not publish changes." });
  }
};
