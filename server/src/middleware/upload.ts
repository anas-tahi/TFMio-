import multer from "multer";
import fs from "fs";
import path from "path";

const uploadDir = path.resolve("uploads/documents");
fs.mkdirSync(uploadDir, { recursive: true });

/**
 * `file.originalname` comes straight from the client and is never trusted:
 * without this, a crafted name like "../../../evil.txt" could make multer
 * write the uploaded file outside `uploadDir` (path traversal / arbitrary
 * file write). We strip any directory component and keep only a safe
 * character set, preserving the extension for readability.
 */
function sanitizeOriginalName(name: string): string {
  const base = path.basename(name); // drops any "../" or folder path
  const ext = path.extname(base).toLowerCase();
  const stem = base
    .slice(0, base.length - ext.length)
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 100);
  const safeExt = ext.replace(/[^a-zA-Z0-9.]/g, "").slice(0, 10);
  return `${stem || "document"}${safeExt}`;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}-${sanitizeOriginalName(file.originalname)}`);
  },
});

function fileFilter(_req: unknown, file: Express.Multer.File, cb: multer.FileFilterCallback) {
  if (file.mimetype !== "application/pdf") {
    return cb(new Error("Solo se permiten archivos PDF"));
  }
  cb(null, true);
}

export const uploadDocument = multer({
  storage,
  fileFilter,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
});