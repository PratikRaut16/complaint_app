// constants.js

"use strict";

let constants = {
  ROLE: {
    SUPERADMIN: 1,
    ADMIN: 2,
    CUSTOMER: 3,
    VENDOR: 4,
    DELIVERYPERSON: 5,
  },
  REG_TYPE: {
    NORMAL: "NORMAL",
    SOCIAL: "SOCIAL",
  },
  AUTH_TYPE: {
    SIGNUP: "SIGNUP",
    LOGIN: "LOGIN",
  },
  OTP_LENGTH: 4,
  USER_SIGN_UP: "PRIMARY_ROLE_UNIQUE",
  USER_SIGN_UP_TYPE: {
    PRIMARY_UNIQUE: "PRIMARY_UNIQUE",
    PRIMARY_ROLE_UNIQUE: "PRIMARY_ROLE_UNIQUE",
  },
  STATUS_CODES: {
    SUCCESS: 200,
    VALIDATION: 422,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    BAD_REQUEST: 400,
    SERVER_ERROR: 500,
    REQUEST_TIMEOUT: 408,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500
  },
  RESPONCE_KEY: {
    STATUS: "status",
    MESSAGE: "message",
    STATUS_CODE: "statusCode",
    DATA: "data",
    TOTAL_BILL: "total_discounted_bill",
    TOTAL: "total_bill",
    TOKEN: "token",
    ERROR: "error",
    REDIRECT_TO: "redirectTo",
    SR_NO_START: "sr_no_start",
    COUNT: "count",
    BILLSUMMARY : "billSummary"
  },
  VERIFICATION_TYPE: {
    Email: "Email",
    Phone: "Phone",
  },
  USER_PERMISSIONS: {
    CREATE: "is_create",
    READ: "is_read",
    UPDATE: "is_edit",
    DELETE: "is_delete",
  },
  IMAGE_VALIDATION_EXTENSTION: {
    PNG: "png",
    JPG: "jpg",
    JPEG: "jpeg",
  },
  PDF_VALIDATION_EXTENSION: {
    PDF: "pdf",
  },
  EXCEL_VALIDATION_EXTENSION: {
    EXCEL: "xlsx",
    CSV: "csv",
  },
  IMAGE_UPLOAD_SIZE: {
    BANNER: 5000000, // 5 mb in bytes
    CATEGORY: 5000000, // 5 mb in bytes
    PROFILE: 5000000, // 5 mb in bytes
    NOTIFICATIONTYPE: 5000000, // 5 mb in bytes
    PRODUCT: 5000000, // 5 mb in bytes
    REVIEW: 5000000, // 5 mb in bytes
  },
  FILE_UPLOAD_SIZE: {
    SHOP_DOC: 5000000, // 5 mb in bytes
  },
  STATUS: {
    ACTIVE: 1,
    INACTIVE: 0,
  },
  CATEGORY_STATUS: {
    ACTIVE: "ACTIVE",
    INACTIVE: "INACTIVE",
  },
  CATEGORY_DESPLAY_FOR:{
     SHOP:"SHOP",
     PRODUCT:"PRODUCT"
  },
  BANNER_STATUS: {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
  },
  USER_STATUS: {
    Pending: "Pending",
    Approved: "Approved",
    Rejected: "Rejected",
    Invalid: "Invalid",
    Blocked: "Blocked",
  },
  FILE_STATUS: {
    PENDING: "PENDING",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
  },
  DELIVERY_BOY_ORDER_STATUS: {
    PENDING: "PENDING",
    ACCEPT: "ACCEPT",
    // DELIVERED : "DELIVERED",
    // CANCEL : "CANCEL",
    REJECT: "REJECT",
    TRANSFER_TO_OTHER: "TRANSFER_TO_OTHER",
  },
  ORDER_STATUS: {
    PENDING: "PENDING",
    COMPLETE: "COMPLETED",
    DELIVERED: "DELIVERED",
    CANCELLED: "CANCELLED",
    ORDER_RECEIVED: "ORDER_RECEIVED",
    ORDER_CONFIRMED: "ORDER_CONFIRMED",
  },

  TRANSACTION_STATUS: {
    PAYMENT_COMPLETED: "Payment-Completed",
    PENDING: "Pending",
    PAYMENT_FAILED: "Payment-Failed",
  },
  PAYMENT_TYPE: {
    ONLINE: "Online",
    COD: "COD",
    OTHER: "Other",
  },
  RESET_PASSWORD_SUBJECT: "RESET PASSWORD",
  REQUEST_APPROVAL_SUBJECT: "Status Of Request",
  REGISTER_EMAIL_SUBJECT:
    "Welcome to Restro App! Let the Hunger Games Begins!",
};
module.exports = Object.freeze(constants); // freeze prevents changes by users
