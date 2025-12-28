const { User } = require('../models');
const { ReE } = require('../services/util.service');
const { Op } = require('sequelize');

let checkScoreTokenUser = async function (req, res, next) {
    let Secret_Token = req.header('Secret_Token');
    if(Secret_Token != '31f646820cc2db7fe362ce05d76c96d5') {
    return ReE(res, { data: 'UNAUTHORIZED_TOKEN', message: "Unauthorized Token", code: 204 }, 401);
    }
    next();
}
module.exports.checkUser = checkScoreTokenUser;