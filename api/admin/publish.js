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

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!validSession(req)) return res.status(401).json({ error: "Please log in again." });
  if (!process.env.GITHUB_TOKEN) return res.status(503).json({ error: "Publishing is not configured yet." });

  try {
    const body = req.body || {};
    const content = body.content;
    if (!content || typeof content !== "object") return res.status(400).json({ error: "Missing website content." });
    const uploads = Array.isArray(body.uploads) ? body.uploads : [];
    if (uploads.length > 15) return res.status(400).json({ error: "Upload up to 15 images at a time." });

    const totalUploadChars = uploads.reduce((sum, file) => sum + String(file.data || "").length, 0);
    if (totalUploadChars > 3_500_000) return res.status(413).json({ error: "The optimized photos are still too large. Please select fewer photos for this publish." });

    const imagePaths = {};
    const galleryAdded = [];
    const treeEntries = [];

    // Create image blobs concurrently, then publish every file in one Git commit.
    const prepared = uploads.map(file => {
      const type = String(file.type || "");
      const ext = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" })[type];
      if (!ext || typeof file.data !== "string") throw new Error("Use JPG, PNG or WebP images.");
      const bytes = Buffer.from(file.data, "base64");
      if (bytes.length > 1.3 * 1024 * 1024) throw new Error("An optimized image is still too large. Please try another photo.");
      const name = crypto.randomUUID() + "." + ext;
      const path = "assets/images/" + (file.key ? "managed/" : "gallery/") + name;
      return { file, bytes, name, path };
    });

    const blobs = await Promise.all(prepared.map(item =>
      github("/repos/" + OWNER + "/" + REPO + "/git/blobs", {
        method: "POST",
        body: JSON.stringify({ content: item.bytes.toString("base64"), encoding: "base64" })
      })
    ));

    prepared.forEach((item, index) => {
      treeEntries.push({ path: item.path, mode: "100644", type: "blob", sha: blobs[index].sha });
      const publicPath = "/" + item.path;
      if (["hero", "welcome", "about"].includes(item.file.key)) imagePaths[item.file.key] = publicPath;
      else galleryAdded.push(publicPath);
    });

    content.images = content.images || {};
    Object.assign(content.images, imagePaths);
    content.gallery = [...(Array.isArray(content.gallery) ? content.gallery : []), ...galleryAdded];

    const jsonBytes = Buffer.from(JSON.stringify(content, null, 2), "utf8");
    const contentBlob = await github("/repos/" + OWNER + "/" + REPO + "/git/blobs", {
      method: "POST",
      body: JSON.stringify({ content: jsonBytes.toString("utf8"), encoding: "utf-8" })
    });
    treeEntries.push({ path: "data/site-content.json", mode: "100644", type: "blob", sha: contentBlob.sha });

    const ref = await github("/repos/" + OWNER + "/" + REPO + "/git/ref/heads/" + BRANCH);
    const parentSha = ref.object.sha;
    const parent = await github("/repos/" + OWNER + "/" + REPO + "/git/commits/" + parentSha);
    const tree = await github("/repos/" + OWNER + "/" + REPO + "/git/trees", {
      method: "POST",
      body: JSON.stringify({ base_tree: parent.tree.sha, tree: treeEntries })
    });
    const commit = await github("/repos/" + OWNER + "/" + REPO + "/git/commits", {
      method: "POST",
      body: JSON.stringify({
        message: "Admin: publish school website content" + (uploads.length ? " and " + uploads.length + " image(s)" : ""),
        tree: tree.sha,
        parents: [parentSha]
      })
    });
    await github("/repos/" + OWNER + "/" + REPO + "/git/refs/heads/" + BRANCH, {
      method: "PATCH",
      body: JSON.stringify({ sha: commit.sha, force: false })
    });

    return res.status(200).json({
      ok: true,
      content,
      imagePaths,
      message: uploads.length
        ? "Published successfully. " + uploads.length + " image(s) and website content were saved in one commit."
        : "Website content published successfully."
    });
  } catch (error) {
    return res.status(500).json({ error: error.message || "Could not publish changes." });
  }
};
