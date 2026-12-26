import multer from "multer";
import type { Request, Response, NextFunction } from "express";

const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"].includes(file.mimetype)) {
      callback(new Error("Upload a JPEG, PNG, WebP, GIF, or AVIF image"));
      return;
    }
    callback(null, true);
  },
}).single("image");

export function parseImageUpload(req: Request, res: Response, next: NextFunction) {
  parser(req, res, (error) => {
    if (!error) {
      next();
      return;
    }
    const isSizeError = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
    res.status(isSizeError ? 413 : 400).json({
      message: isSizeError ? "Images must be 8 MB or smaller" : error.message,
    });
  });
}
