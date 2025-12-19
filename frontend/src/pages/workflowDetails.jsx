// frontend/src/pages/WorkflowDetails.jsx
import React, { useEffect, useState } from 'react';
import api from '../api';
import { useParams, useNavigate } from 'react-router-dom';

const STANDARD_STEPS = ['Receive','Triage','Investigate','Resolve','Close'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function WorkflowDetails(){
  const { id } = useParams();
  const nav = useNavigate();

  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  // editable fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [businessUnit, setBusinessUnit] = useState('');
  const [mailbox, setMailbox] = useState('');
  const [objective, setObjective] = useState('');
  const [steps, setSteps] = useState([]);
  const [users, setUsers] = useState('');

  useEffect(() => { fetchWorkflow(); }, [id]);

  async function fetchWorkflow(){
    setLoading(true);
    setError(null);
    try{
      const res = await api.get(`/workflows/${id}`);
      setWorkflow(res.data);
      setName(res.data.name || '');
      setDescription(res.data.description || '');
      setBusinessUnit(res.data.businessUnit || '');
      setMailbox(res.data.mailbox || '');
      setObjective(res.data.objective || '');
      setSteps(res.data.steps || []);
      setUsers((res.data.users || []).join(','));
    }catch(err){
      console.error(err);
      setError(err?.response?.data?.error || 'Failed to load workflow');
    }finally{
      setLoading(false);
    }
  }

  function toggleStep(step){
    setSteps(prev => prev.includes(step) ? prev.filter(s => s !== step) : [...prev, step]);
  }

  function validate() {
    if(!name || !description || !businessUnit || !mailbox){
      setError('Please fill required fields: Name, Description, Business Unit and Mailbox.');
      return false;
    }
    if(!EMAIL_RE.test(mailbox)) {
      setError('Mailbox must be a valid email address.');
      return false;
    }
    return true;
  }

  async function handleSave(){
    setError(null);
    setInfo(null);

    if(!validate()) return;

    const payload = {
      name,
      description,
      businessUnit,
      mailbox,
      objective,
      steps,
      users: users.split(',').map(s => s.trim()).filter(Boolean)
    };

    try{
      setSaving(true);
      const res = await api.put(`/workflows/${id}`, payload);
      setInfo('Workflow updated successfully.');
      setWorkflow(res.data);
      setTimeout(() => setInfo(null), 2000);
    }catch(err){
      console.error(err);
      setError(err?.response?.data?.error || 'Failed to update workflow');
    }finally{
      setSaving(false);
    }
  }

  async function handleDelete(){
    if(!window.confirm('Delete this workflow? This action cannot be undone.')) return;
    try{
      await api.delete(`/workflows/${id}`);
      nav('/workflows');
    }catch(err){
      console.error(err);
      setError(err?.response?.data?.error || 'Failed to delete workflow');
    }
  }

  if(loading) return <div style={{ padding: 12 }}>Loading…</div>;

  if(error) return (
    <div style={{ padding: 12 }}>
      <div style={{ background: '#ffecec', color: '#cc0000', padding: 12, borderRadius: 6 }}>{error}</div>
      <div style={{ marginTop: 12 }}><button onClick={() => nav('/workflows')}>Back to list</button></div>
    </div>
  );

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h2>Workflow: {workflow?.name}</h2>

      {info && <div style={{ background: '#e7f9ee', color: '#007a33', padding: 12, borderRadius: 6, marginBottom: 12 }}>{info}</div>}
      {error && <div style={{ background: '#ffecec', color: '#cc0000', padding: 12, borderRadius: 6, marginBottom: 12 }}>{error}</div>}

      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontWeight: 600 }}>Workflow Name *</label>
        <input value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: 8 }} />
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontWeight: 600 }}>Workflow Description *</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} style={{ width: '100%', padding: 8, minHeight: 80 }} />
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontWeight: 600 }}>Business Unit *</label>
          <input value={businessUnit} onChange={e => setBusinessUnit(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontWeight: 600 }}>Mailbox *</label>
          <input value={mailbox} onChange={e => setMailbox(e.target.value)} style={{ width: '100%', padding: 8 }} />
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontWeight: 600 }}>Objective (optional)</label>
        <input value={objective} onChange={e => setObjective(e.target.value)} style={{ width: '100%', padding: 8 }} />
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontWeight: 600 }}>Steps (optional)</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
          {STANDARD_STEPS.map(s => (
            <label key={s} style={{ border: '1px solid #ddd', padding: '6px 10px', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={steps.includes(s)} onChange={() => toggleStep(s)} /> <span>{s}</span>
            </label>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <label style={{ display: 'block', fontWeight: 600 }}>Users (optional, comma separated)</label>
        <input value={users} onChange={e => setUsers(e.target.value)} placeholder="managers,reviewers" style={{ width: '100%', padding: 8 }} />
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={handleSave} disabled={saving} style={{ padding: '10px 14px', fontWeight: 600 }}>
          {saving ? 'Saving…' : 'Save'}
        </button>
        <button onClick={() => nav('/workflows')}>Back to list</button>
        <button onClick={handleDelete} style={{ marginLeft: 'auto', color: '#cc0000' }}>Delete Workflow</button>
      </div>
    </div>
  );
}
