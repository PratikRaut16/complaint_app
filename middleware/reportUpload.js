const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ✅ Define base upload path inside the project
const baseFileUploadPath = path.join(__dirname, "../uploads/reports");

// ✅ Create uploads/reports directory if it doesn't exist
if (!fs.existsSync(baseFileUploadPath)) {
  fs.mkdirSync(baseFileUploadPath, { recursive: true });
}

// ✅ Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, baseFileUploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// ✅ Multer file filter (optional)
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "application/pdf"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, and PDF files are allowed"), false);
  }
};

// ✅ Final multer upload middleware
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

module.exports = upload;
