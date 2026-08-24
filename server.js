const express = require("express");
const session = require("express-session");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 10000;
const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const ADMIN1_USER = process.env.ADMIN1_USER || "admin";
const ADMIN1_PASS = process.env.ADMIN1_PASS || "Utkarsh87";
const ADMIN2_USER = process.env.ADMIN2_USER || "admin2";
const ADMIN2_PASS = process.env.ADMIN2_PASS || "change-me-2";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: process.env.SESSION_SECRET || "change-this-session-secret",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" }
}));
app.use("/uploads", express.static(uploadDir));
app.use(express.static(path.join(__dirname, "public")));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, Date.now() + "-" + safe);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    if (file.mimetype.startsWith("audio/")) cb(null, true);
    else cb(new Error("Only audio files are allowed."));
  }
});

function requireAdmin(req, res, next) {
  if (req.session.admin) return next();
  res.status(401).json({ error: "Admin login required." });
}

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  const valid =
    (username === ADMIN1_USER && password === ADMIN1_PASS) ||
    (username === ADMIN2_USER && password === ADMIN2_PASS);

  if (!valid) return res.status(401).json({ error: "Invalid admin credentials." });
  req.session.admin = username;
  res.json({ ok: true, username });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get("/api/me", (req, res) => {
  res.json({ loggedIn: !!req.session.admin, username: req.session.admin || null });
});

app.get("/api/songs", (_, res) => {
  const songs = fs.readdirSync(uploadDir)
    .filter(f => /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(f))
    .map(f => ({
      name: f,
      title: f.replace(/^\d+-/, ""),
      url: "/uploads/" + encodeURIComponent(f)
    }));
  res.json(songs);
});

app.post("/api/upload", requireAdmin, upload.single("song"), (req, res) => {
  res.json({ ok: true, song: req.file.filename });
});

app.delete("/api/songs/:name", requireAdmin, (req, res) => {
  const filename = path.basename(req.params.name);
  const full = path.join(uploadDir, filename);
  if (!fs.existsSync(full)) return res.status(404).json({ error: "Song not found." });
  fs.unlinkSync(full);
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  res.status(400).json({ error: err.message || "Request failed." });
});

app.listen(PORT, () => console.log(`SoundWave running on port ${PORT}`));
