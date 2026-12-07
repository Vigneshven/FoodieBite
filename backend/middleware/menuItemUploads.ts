import multer from "multer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const uploadRoot = path.resolve("public/uploads/menu-items");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    mkdirSync(uploadRoot, { recursive: true });
    cb(null, uploadRoot);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `menu-item-${Date.now()}-${Math.round(Math.random() * 1e5)}${extension}`;

    cb(null, uniqueName);
  },
});

const fileFilter: multer.Options["fileFilter"] = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png"];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPEG, PNG, images are allowed"));
  }
};
export const menuItemUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});
