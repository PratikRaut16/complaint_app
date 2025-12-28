'use strict';

const express = require('express');
const router = express.Router();

const stateController = require('../../controller/state.controller');

// ==============================
// State Routes
// ==============================

// Get all states (pagination + search)
router.post('/get-all-states', stateController.getAllStates);

// Get all states (for dropdown / select)
router.post('/get-state-forselect', stateController.getAllStatesForSelect);

// Get state by ID
router.post('/get-state-by-id', stateController.getStateById);

// Create new state
router.post('/create-state', stateController.createState);

// Update state
router.post('/update-state', stateController.updateState);

// Delete state (soft delete)
router.post('/delete-state', stateController.deleteState);

module.exports = router;
