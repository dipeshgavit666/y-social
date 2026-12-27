import multer from "multer";
import type { Request, Response, NextFunction } from "express";

const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!["image/jpeg", "image/png"].includes(file.mimetype)) {
      callback(new Error("Upload a JPEG or a non-animated PNG image"));
      return;
    }
    callback(null, true);
  },
}).single("image");

export function parseImageUpload(req: Request, res: Response, next: NextFunction) {
  parser(req, res, (error) => {
    if (!error) {
      if (req.file && !isSupportedStillImage(req.file)) {
        res.status(400).json({ message: "Upload a valid JPEG or a non-animated PNG image." });
        return;
      }
      next();
      return;
    }
    const isSizeError = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE";
    res.status(isSizeError ? 413 : 400).json({
      message: isSizeError ? "Images must be 8 MB or smaller" : error.message,
    });
  });
}

function isSupportedStillImage(file: Express.Multer.File): boolean {
  const data = file.buffer;
  if (file.mimetype === "image/jpeg") {
    return data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  }
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (file.mimetype !== "image/png" || data.length < 8 || !data.subarray(0, 8).equals(signature)) return false;
  for (let offset = 8; offset + 12 <= data.length;) {
    const length = data.readUInt32BE(offset);
    const end = offset + 12 + length;
    if (end > data.length) return false;
    const type = data.toString("ascii", offset + 4, offset + 8);
    if (type === "acTL") return false;
    if (type === "IEND") return end === data.length;
    offset = end;
  }
  return false;
}
