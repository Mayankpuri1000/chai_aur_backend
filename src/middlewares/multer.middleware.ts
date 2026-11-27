import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

// Absolute path so it doesn't depend on the directory the server was started from
const UPLOAD_DIR = path.resolve(process.cwd(), "public", "files");

// Git doesn't track empty folders, so make sure the folder exists at startup
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    // Unique name so two uploads (e.g. avatar + coverImage with the same
    // original name, or two users at once) never overwrite each other
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  },
});

export const upload = multer({
  storage,
});
