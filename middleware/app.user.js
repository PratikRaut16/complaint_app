const { User } = require('../models');
const { to, ReE } = require('../services/util.service');
const CONFIG = require('../config/config.json');
const constants = require('../config/constants');

let checkUser = async function (req, res, next) {
    let user, err;
    const providedSecretKey = req.headers['x-secret-key'];
    if (providedSecretKey === CONFIG.app_secret_key) {
        [err, user] = await to(User.findOne({ 
            where: { 
                id: req.user.id
            }}
        ));
        if (err) 
            return ReE(res, 
                {   [constants.RESPONCE_KEY.STATUS_CODE] : constants.STATUS_CODES.UNAUTHORIZED, 
                    [constants.RESPONCE_KEY.MESSAGE]: "Unauthorized user." 
                }, 
                constants.STATUS_CODES.UNAUTHORIZED
            );
        user = req.user;
        next();
    } else {
        return ReE(res, 
            {   [constants.RESPONCE_KEY.STATUS_CODE] : constants.STATUS_CODES.UNAUTHORIZED, 
                [constants.RESPONCE_KEY.MESSAGE]: "Unauthorized user." 
            },
            constants.STATUS_CODES.UNAUTHORIZED
        );
    }
}
module.exports.checkUser = checkUser;