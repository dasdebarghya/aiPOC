// backend/src/routes/workflow.js
// Workflow routes (POC - no auth applied)

const express = require('express');
const router = express.Router();
const controller = require('../controllers/workflowController');

// CRUD endpoints
router.post('/', controller.createWorkflow);        // create
router.get('/', controller.listWorkflows);          // list
router.get('/:id', controller.getWorkflow);         // read single
router.put('/:id', controller.updateWorkflow);     // update
router.delete('/:id', controller.deleteWorkflow);  // delete

module.exports = router;
