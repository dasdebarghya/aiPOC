// backend/src/controllers/caseController.js
// Controllers for case operations. POC mode: requests are processed without authentication.

const Case = require('../models/Case');
const Note = require('../models/Note');
const Attachment = require('../models/Attachment');
const CaseLog = require('../models/CaseLog');

// Create a new case (no auth required for POC)
exports.createCase = async (req, res) => {
  try {
    const { title, description, assignedTo, reason, priority } = req.body;
    if (!title) return res.status(400).json({ error: 'title required' });

    const c = await Case.create({
      title,
      description: description || null,
      assignedTo: assignedTo || null,
      reason: reason || null,
      priority: priority || 'medium',
      createdBy: null // no auth: createdBy not populated
    });

    await CaseLog.create({
      caseId: c._id,
      action: 'created',
      newValue: c,
      createdBy: null
    });

    res.status(201).json(c);
  } catch (err) {
    console.error('createCase error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// List cases
exports.listCases = async (req, res) => {
  try {
    const { stage, status, assignedTo, page = 1, limit = 20 } = req.query;
    const q = {};
    if (stage) q.stage = stage;
    if (status) q.status = status;
    if (assignedTo) q.assignedTo = assignedTo;

    const cases = await Case.find(q)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit, 10))
      .populate('assignedTo createdBy');

    res.json(cases);
  } catch (err) {
    console.error('listCases error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// Get case details
exports.getCase = async (req, res) => {
  try {
    const c = await Case.findById(req.params.id).populate('assignedTo createdBy');
    if (!c) return res.status(404).json({ error: 'not found' });

    const notes = await Note.find({ caseId: c._id }).sort({ createdAt: -1 });
    const attachments = await Attachment.find({ caseId: c._id }).sort({ uploadedAt: -1 });

    res.json({ case: c, notes, attachments });
  } catch (err) {
    console.error('getCase error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// Update stage (no role checks in POC)
exports.updateStage = async (req, res) => {
  try {
    const { stage } = req.body;
    if (!stage) return res.status(400).json({ error: 'stage is required' });

    const c = await Case.findById(req.params.id);
    if (!c) return res.status(404).json({ error: 'not found' });

    // Simple allowed transitions map (basic validation)
    const valid = {
      'assigned': ['gathering-info'],
      'gathering-info': ['conclusion'],
      'conclusion': ['completed']
    };

    if (c.stage === stage) return res.json(c);

    if (!valid[c.stage] || !valid[c.stage].includes(stage)) {
      // For POC we allow admin-like override, but return 403 for invalid transitions
      return res.status(403).json({ error: 'invalid transition' });
    }

    const old = c.stage;
    c.stage = stage;
    await c.save();

    await CaseLog.create({
      caseId: c._id,
      action: 'stage-change',
      oldValue: { stage: old },
      newValue: { stage },
      createdBy: null
    });

    res.json(c);
  } catch (err) {
    console.error('updateStage error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// Add note (no auth)
exports.addNote = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text required' });

    const note = await Note.create({
      caseId: req.params.id,
      text,
      createdBy: null
    });

    await CaseLog.create({
      caseId: req.params.id,
      action: 'note-add',
      newValue: note,
      createdBy: null
    });

    res.status(201).json(note);
  } catch (err) {
    console.error('addNote error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// Add attachment metadata (expects fileUrl)
exports.addAttachment = async (req, res) => {
  try {
    const { fileUrl, mimeType, meta } = req.body;
    if (!fileUrl) return res.status(400).json({ error: 'fileUrl is required' });

    const att = await Attachment.create({
      caseId: req.params.id,
      fileUrl,
      mimeType: mimeType || null,
      uploadedBy: null,
      uploadedAt: new Date(),
      meta: meta || null
    });

    await CaseLog.create({
      caseId: req.params.id,
      action: 'attachment-upload',
      newValue: { attachmentId: att._id, fileUrl },
      createdBy: null
    });

    res.status(201).json(att);
  } catch (err) {
    console.error('addAttachment error', err);
    res.status(500).json({ error: 'server error' });
  }
};
