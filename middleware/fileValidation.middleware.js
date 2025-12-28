const constants = require("../config/constants");

const isImage = (fieldName, { req }) => {
  const files = req.files[fieldName];
  if (Array.isArray(files)) {
    for (const file of files) {
      const originalname = file.name;
      if (!originalname) {
        return false;
      }

      const extension = originalname.split(".").pop().toLowerCase();
      if (Object.values(constants.IMAGE_VALIDATION_EXTENSTION).includes(extension)) {
        return true; 
      }
    }
  } else {
    const originalname = files.name;
    if (!originalname) {
      return false;
    }
    const extension = originalname.split(".").pop().toLowerCase();
    for (const ext of Object.values(constants.IMAGE_VALIDATION_EXTENSTION)) {
      if (ext === extension) {
        return true;
      }
    }
  }

  return false;
};

const isPDF = (fieldName, { req }) => {
  const originalname = req.files[fieldName]?.name;
  if (!originalname) {
    return false;
  }
  const extension = originalname.split(".").pop().toLowerCase();
  return extension === constants.PDF_VALIDATION_EXTENSION.PDF ? true : false;
};

const isExcel = (fieldName, { req }) => {
  const originalname = req.files[fieldName]?.name;
  if (!originalname) {
    return false;
  }
  const extension = originalname.split(".").pop().toLowerCase();
  for (const ext of Object.values(constants.EXCEL_VALIDATION_EXTENSION)) {
    if (ext === extension) {
      return true;
    }
  }
  return false;
};

module.exports = {
  isImage,
  isPDF,
  isExcel,
};
