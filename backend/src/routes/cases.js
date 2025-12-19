// backend/src/routes/cases.js
// Routes for case operations. No authentication middleware applied for POC.

const express = require('express');
const router = express.Router();
const controller = require('../controllers/caseController');

// Case endpoints (no auth middleware)
router.post('/', controller.createCase);
router.get('/', controller.listCases);
router.get('/:id', controller.getCase);
router.put('/:id/stage', controller.updateStage);
router.post('/:id/notes', controller.addNote);
router.post('/:id/attachments', controller.addAttachment);

module.exports = router;
