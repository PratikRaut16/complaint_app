'use strict';

// controllers/state.controller.js
const { State } = require('../models');
const constants = require('../config/constants');
const { Op } = require('sequelize');

// ==============================
// Get all states (with pagination + search)
// ==============================
const getAllStates = async (req, res) => {
  try {
    const { page, limit, search = '' } = req.body;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const offset = (pageNum - 1) * limitNum;

    const { rows: states, count } = await State.findAndCountAll({
      where: {
        [Op.or]: [
          { state_name: { [Op.like]: `%${search}%` } },
          { state_code: { [Op.like]: `%${search}%` } }
        ]
      },
      offset,
      limit: limitNum,
      order: [['created_at', 'DESC']]
    });

    return res.status(constants.STATUS_CODES.SUCCESS).json({
      status: true,
      message: 'States fetched successfully',
      data: states,
      pagination: {
        total: count,
        page: pageNum,
        limit: limitNum
      }
    });
  } catch (err) {
    return res.status(constants.STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      status: false,
      message: 'Error fetching states',
      error: err.message
    });
  }
};

// ==============================
// Get all states (for dropdown / select)
// ==============================
const getAllStatesForSelect = async (req, res) => {
  try {
    const { search = '' } = req.body;

    const { rows: states, count } = await State.findAndCountAll({
      where: {
        [Op.or]: [
          { state_name: { [Op.like]: `%${search}%` } },
          { state_code: { [Op.like]: `%${search}%` } }
        ]
      },
      order: [['state_name', 'ASC']]
    });

    return res.status(constants.STATUS_CODES.SUCCESS).json({
      status: true,
      message: 'States fetched successfully',
      data: states,
      pagination: {
        total: count
      }
    });
  } catch (err) {
    return res.status(constants.STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      status: false,
      message: 'Error fetching states',
      error: err.message
    });
  }
};

// ==============================
// Get state by ID
// ==============================
const getStateById = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(constants.STATUS_CODES.BAD_REQUEST).json({
        status: false,
        message: 'State ID is required'
      });
    }

    const state = await State.findOne({ where: { id } });

    if (!state) {
      return res.status(constants.STATUS_CODES.NOT_FOUND).json({
        status: false,
        message: 'State not found'
      });
    }

    return res.status(constants.STATUS_CODES.SUCCESS).json({
      status: true,
      message: 'State fetched successfully',
      data: state
    });
  } catch (err) {
    return res.status(constants.STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      status: false,
      message: 'Error retrieving state',
      error: err.message
    });
  }
};

// ==============================
// Create new state
// ==============================
const createState = async (req, res) => {
  try {
    const { state_name, state_code } = req.body;

    if (!state_name || !state_code) {
      return res.status(constants.STATUS_CODES.BAD_REQUEST).json({
        status: false,
        message: 'State name and state code are required'
      });
    }

    const existingState = await State.findOne({
      where: {
        [Op.or]: [
          { state_name },
          { state_code }
        ]
      }
    });

    if (existingState) {
      return res.status(constants.STATUS_CODES.CONFLICT).json({
        status: false,
        message: 'State with same name or code already exists'
      });
    }

    const newState = await State.create({
      state_name,
      state_code
    });

    return res.status(constants.STATUS_CODES.SUCCESS).json({
      status: true,
      message: 'State created successfully',
      data: newState
    });
  } catch (err) {
    return res.status(constants.STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      status: false,
      message: 'Error creating state',
      error: err.message
    });
  }
};

// ==============================
// Update state
// ==============================
const updateState = async (req, res) => {
  try {
    const { id, ...updateData } = req.body;

    if (!id) {
      return res.status(constants.STATUS_CODES.BAD_REQUEST).json({
        status: false,
        message: 'State ID is required'
      });
    }

    const state = await State.findByPk(id);

    if (!state) {
      return res.status(constants.STATUS_CODES.NOT_FOUND).json({
        status: false,
        message: 'State not found'
      });
    }

    await state.update(updateData);

    return res.status(constants.STATUS_CODES.SUCCESS).json({
      status: true,
      message: 'State updated successfully'
    });
  } catch (err) {
    return res.status(constants.STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      status: false,
      message: 'Update error',
      error: err.message
    });
  }
};

// ==============================
// Delete state (soft delete)
// ==============================
const deleteState = async (req, res) => {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(constants.STATUS_CODES.BAD_REQUEST).json({
        status: false,
        message: 'State ID is required'
      });
    }

    const state = await State.findByPk(id);

    if (!state) {
      return res.status(constants.STATUS_CODES.NOT_FOUND).json({
        status: false,
        message: 'State not found'
      });
    }

    await state.destroy();

    return res.status(constants.STATUS_CODES.SUCCESS).json({
      status: true,
      message: 'State deleted successfully'
    });
  } catch (err) {
    return res.status(constants.STATUS_CODES.INTERNAL_SERVER_ERROR).json({
      status: false,
      message: 'Delete error',
      error: err.message
    });
  }
};

// ==============================
// Export controller functions
// ==============================
module.exports = {
  getAllStates,
  getAllStatesForSelect,
  getStateById,
  createState,
  updateState,
  deleteState
};
