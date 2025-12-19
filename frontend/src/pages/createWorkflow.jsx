import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

const STANDARD_STEPS = ['Receive','Triage','Investigate','Resolve','Close'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CreateWorkflow(){
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [businessUnit, setBusinessUnit] = useState('');
  const [mailbox, setMailbox] = useState('');
  const [objective, setObjective] = useState('');
  const [steps, setSteps] = useState([]);
  const [users, setUsers] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errors, setErrors] = useState({});

  const nav = useNavigate();

  function toggleStep(step){
    setSteps(prev => prev.includes(step) ? prev.filter(s => s !== step) : [...prev, step]);
  }

  function clearMessages(){
    setErrors({});
    setSuccessMsg(null);
  }

  function validate(){
    const e = {};
    if (!name.trim()) e.name = 'Workflow name is required.';
    if (!description.trim()) e.description = 'Workflow description is required.';
    if (!businessUnit.trim()) e.businessUnit = 'Business Unit is required.';
    if (!mailbox.trim()) {
      e.mailbox = 'Mailbox is required.';
    } else if (!EMAIL_RE.test(mailbox)) {
      e.mailbox = 'Mailbox must be a valid email address.';
    }
    return e;
  }

  async function handleSubmit(evt){
    evt.preventDefault();
    clearMessages();
    const eobj = validate();
    if (Object.keys(eobj).length) {
      setErrors(eobj);
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      businessUnit: businessUnit.trim(),
      mailbox: mailbox.trim(),
      objective: objective.trim() || null,
      steps,
      users: users.split(',').map(s => s.trim()).filter(Boolean)
    };

    try {
      setSaving(true);
      await api.post('/workflows', payload);
      setSuccessMsg('Workflow created successfully.');
      setTimeout(() => nav('/workflows'), 2000);
    } catch (err) {
      const msg = err?.response?.data?.error || 'Failed to create workflow. Please try again.';
      setErrors({ _form: msg });
    } finally {
      setSaving(false);
    }
  }

  function handleReset(){
    setName('');
    setDescription('');
    setBusinessUnit('');
    setMailbox('');
    setObjective('');
    setSteps([]);
    setUsers('');
    clearMessages();
  }

  return (
    <div className="container">
      <div className="page-heading">
        <h2>Create Workflow</h2>
      </div>

      {successMsg && <div className="alert-success" role="status">{successMsg}</div>}
      {errors._form && <div className="alert-error" role="alert">{errors._form}</div>}

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <label className="form-label">Workflow Name <span className="required-star">*</span></label>
          <input
            className="input form-input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g., Customer onboarding"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'err-name' : undefined}
          />
          {errors.name && <div id="err-name" className="form-field-error">{errors.name}</div>}
        </div>

        <div className="form-row">
          <label className="form-label">Workflow Description <span className="required-star">*</span></label>
          <textarea
            className="input form-textarea"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Short description of the workflow"
            aria-invalid={!!errors.description}
            aria-describedby={errors.description ? 'err-desc' : undefined}
          />
          {errors.description && <div id="err-desc" className="form-field-error">{errors.description}</div>}
        </div>

        <div className="form-row">
          <label className="form-label">Business Unit <span className="required-star">*</span></label>
          <input
            className="input form-input"
            value={businessUnit}
            onChange={e => setBusinessUnit(e.target.value)}
            placeholder="e.g., Finance"
            aria-invalid={!!errors.businessUnit}
            aria-describedby={errors.businessUnit ? 'err-bu' : undefined}
          />
          {errors.businessUnit && <div id="err-bu" className="form-field-error">{errors.businessUnit}</div>}
        </div>

        <div className="form-row">
          <label className="form-label">Mailbox <span className="required-star">*</span></label>
          <input
            className="input form-input"
            value={mailbox}
            onChange={e => setMailbox(e.target.value)}
            placeholder="team@example.com"
            aria-invalid={!!errors.mailbox}
            aria-describedby={errors.mailbox ? 'err-mailbox' : undefined}
          />
          {errors.mailbox && <div id="err-mailbox" className="form-field-error">{errors.mailbox}</div>}
        </div>

        <div className="form-row">
          <label className="form-label">Objective <span className="text-muted">(optional)</span></label>
          <input
            className="input form-input"
            value={objective}
            onChange={e => setObjective(e.target.value)}
            placeholder="What this workflow achieves"
          />
        </div>

        <div className="form-row">
          <label className="form-label">Steps (optional)</label>
          <div className="steps-list" role="list">
            {STANDARD_STEPS.map(s => (
              <label key={s} className="step-chip">
                <input type="checkbox" checked={steps.includes(s)} onChange={() => toggleStep(s)} />
                <span>{s}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="form-row">
          <label className="form-label">Users (optional, comma separated)</label>
          <input
            className="input form-input"
            value={users}
            onChange={e => setUsers(e.target.value)}
            placeholder="manager1, reviewer1"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Create Workflow'}
          </button>
          <button type="button" className="btn" onClick={handleReset}>Reset</button>
        </div>

        <div className="spacer" />

      </form>
    </div>
  );
}
