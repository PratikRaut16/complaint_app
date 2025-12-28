const constants = require("../config/constants");

isImageSizeValid = (fieldName, moduleName, { req }) => {

  const module = moduleName?.toUpperCase();
  if (req.files[fieldName] && req.files[fieldName] !== null && req.files[fieldName] !== undefined) {
    const size = req.files[fieldName]?.size;
    if (size > constants.IMAGE_UPLOAD_SIZE[module]) {
      return false;
    } else {
      return true;
    }
  }
  return true;
};

isFileSizeValid = (fieldName, moduleName, { req }) => {

  const module = moduleName?.toUpperCase();
  if (req.files[fieldName] && req.files[fieldName] !== null && req.files[fieldName] !== undefined) {
    const size = req.files[fieldName]?.size;
    if (size > constants.FILE_UPLOAD_SIZE[module]) {
      return false;
    } else {
      return true;
    }
  }
  return true;
};


module.exports = {
  isImageSizeValid,
  isFileSizeValid
};
