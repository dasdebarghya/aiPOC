// backend/src/controllers/workflowController.js
// Full CRUD controller with pagination & filtering for list endpoint.

const Workflow = require('../models/Workflow');

// Create workflow
exports.createWorkflow = async (req, res) => {
  try {
    const { name, description, businessUnit, mailbox, objective, steps, users } = req.body;
    if (!name || !description || !businessUnit || !mailbox) {
      return res.status(400).json({ error: 'Missing required fields: name, description, businessUnit, mailbox' });
    }
    const wf = await Workflow.create({
      name,
      description,
      businessUnit,
      mailbox,
      objective: objective || null,
      steps: Array.isArray(steps) ? steps : (steps ? [steps] : []),
      users: Array.isArray(users) ? users : (users ? users : []),
      createdBy: null
    });
    res.status(201).json(wf);
  } catch (err) {
    console.error('createWorkflow error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// List workflows with pagination & filtering
exports.listWorkflows = async (req, res) => {
  try {
    // Supported query params:
    // page (1-based), limit, q (free text), businessUnit, mailbox
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || '20', 10), 1), 100);
    const { q, businessUnit, mailbox } = req.query;

    const filter = {};
    if (q) {
      const re = new RegExp(q, 'i');
      filter.$or = [{ name: re }, { description: re }, { businessUnit: re }, { mailbox: re }];
    }
    if (businessUnit) filter.businessUnit = businessUnit;
    if (mailbox) filter.mailbox = mailbox;

    const [items, total] = await Promise.all([
      Workflow.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Workflow.countDocuments(filter)
    ]);

    res.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (err) {
    console.error('listWorkflows error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// Get single workflow
exports.getWorkflow = async (req, res) => {
  try {
    const wf = await Workflow.findById(req.params.id);
    if (!wf) return res.status(404).json({ error: 'not found' });
    res.json(wf);
  } catch (err) {
    console.error('getWorkflow error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// Update workflow
exports.updateWorkflow = async (req, res) => {
  try {
    const { name, description, businessUnit, mailbox, objective, steps, users } = req.body;
    const wf = await Workflow.findById(req.params.id);
    if (!wf) return res.status(404).json({ error: 'not found' });

    // update allowed fields
    if (name !== undefined) wf.name = name;
    if (description !== undefined) wf.description = description;
    if (businessUnit !== undefined) wf.businessUnit = businessUnit;
    if (mailbox !== undefined) wf.mailbox = mailbox;
    if (objective !== undefined) wf.objective = objective;
    if (steps !== undefined) wf.steps = Array.isArray(steps) ? steps : (steps ? [steps] : []);
    if (users !== undefined) wf.users = Array.isArray(users) ? users : (users ? users : []);

    await wf.save();
    res.json(wf);
  } catch (err) {
    console.error('updateWorkflow error', err);
    res.status(500).json({ error: 'server error' });
  }
};

// Delete workflow
exports.deleteWorkflow = async (req, res) => {
  try {
    const wf = await Workflow.findById(req.params.id);
    if (!wf) return res.status(404).json({ error: 'not found' });

    await Workflow.deleteOne({ _id: wf._id });
    res.json({ success: true, id: wf._id });
  } catch (err) {
    console.error('deleteWorkflow error', err);
    res.status(500).json({ error: 'server error' });
  }
};
