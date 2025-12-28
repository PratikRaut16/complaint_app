const express = require("express");
const Router = express.Router();

const StateRoutes = require("./moduleRoutes/state.routes");

Router.use("/states", StateRoutes);

module.exports =  Router;