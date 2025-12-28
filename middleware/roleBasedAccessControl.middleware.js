const { RoleModule, RolePermission } = require("../models");
const { to, ReE } = require("../services/util.service");
const constants = require("../config/constants");

exports.checkPermission = (moduleName, permission) => {
  return async (req, res, next) => {
    const userRoleId = req.user ? req.user.role_id : "";
    const roleModule = await RoleModule.findOne({
      where: {
        name: moduleName,
      },
    });
    if (roleModule && userRoleId !== "" && permission !== "") {
      const userPermissions = await RolePermission.findOne({
        where: {
          role_id: userRoleId,
          module_id: roleModule.id,
        },
      });
      if (userPermissions && userPermissions[permission]) {
        next();
      } else {
        return ReE(
          res,
          {
            [constants.RESPONCE_KEY.STATUS_CODE]:
              constants.STATUS_CODES.FORBIDDEN,
            static_key: "UNAUTHORIZED_USER",
            [constants.RESPONCE_KEY.MESSAGE]: "Access denied",
          },
          constants.STATUS_CODES.FORBIDDEN
        );
      }
    } else {
      return ReE(
        res,
        {
          [constants.RESPONCE_KEY.STATUS_CODE]:
            constants.STATUS_CODES.FORBIDDEN,
          static_key: "UNAUTHORIZED_USER",
          [constants.RESPONCE_KEY.MESSAGE]: "Access denied",
        },
        constants.STATUS_CODES.FORBIDDEN
      );
    }
  };
};
