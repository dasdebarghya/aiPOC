import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';

export default function WorkflowList(){
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [infoMsg, setInfoMsg] = useState(null);

  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [filterBU, setFilterBU] = useState('');
  const [filterMailbox, setFilterMailbox] = useState('');

  const [deletingId, setDeletingId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [openTileMenuId, setOpenTileMenuId] = useState(null);

  const nav = useNavigate();

  useEffect(() => { fetchWorkflows(); }, [page, q, filterBU, filterMailbox]);

  useEffect(() => {
    function onDoc(e){
      const clickedInMenu = !!e.target.closest('.tile-menu');
      const clickedOnDot = !!e.target.closest('.tile-actions-dot');
      if (!clickedInMenu && !clickedOnDot) {
        setOpenTileMenuId(null);
      }
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  async function fetchWorkflows(){
    setLoading(true);
    setError(null);
    try{
      const params = { page, limit };
      if (q) params.q = q;
      if (filterBU) params.businessUnit = filterBU;
      if (filterMailbox) params.mailbox = filterMailbox;
      const res = await api.get('/workflows', { params });
      setWorkflows(res.data.items || []);
      setTotal(res.data.total || 0);
    }catch(err){
      console.error(err);
      setError(err?.response?.data?.error || 'Failed to load workflows');
    }finally{
      setLoading(false);
    }
  }

  function openConfirmDelete(id){
    setDeletingId(id);
    setConfirmOpen(true);
    setOpenTileMenuId(null);
  }

  async function doDelete(){
    if(!deletingId) return;
    setConfirmOpen(false);
    const prev = workflows.slice();
    setWorkflows(prev.filter(w => w._id !== deletingId));
    setInfoMsg('Deleting workflow...');
    try{
      await api.delete(`/workflows/${deletingId}`);
      setInfoMsg('Workflow deleted successfully.');
      setTimeout(() => setInfoMsg(null), 2000);
      fetchWorkflows();
    }catch(err){
      console.error(err);
      setError(err?.response?.data?.error || 'Failed to delete workflow');
      setWorkflows(prev);
    }finally{
      setDeletingId(null);
    }
  }

  function toggleTileMenu(id){
    setOpenTileMenuId(prev => (prev === id ? null : id));
  }

  function formatTimestamp(dt){
    if (!dt) return 'Last Updated: —';
    const d = new Date(dt);
    const month = d.toLocaleString('default', { month: 'short' });
    const day = d.getDate();
    let hours = d.getHours();
    const minutes = d.getMinutes().toString().padStart(2, '0');
    let ampm = 'AM';
    if (hours >= 12) ampm = 'PM';
    if (hours === 0) hours = 12;
    if (hours > 12) hours -= 12;
    return `Last Updated: ${month}${day}, ${hours}:${minutes}${ampm}`;
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="container">
      <div className="page-heading"><h2>My Workflows</h2></div>

      <div className="toolbar-wrapper" role="region" aria-label="Workflow filters">
        <div className="toolbar">
          <input className="input input--flex" placeholder="Search workflows..." value={q} onChange={e => setQ(e.target.value)} />
          <input className="input input--small" placeholder="Business Unit" value={filterBU} onChange={e => setFilterBU(e.target.value)} />
          <input className="input input--medium" placeholder="Mailbox" value={filterMailbox} onChange={e => setFilterMailbox(e.target.value)} />
          <button className="btn btn-primary" onClick={() => { setPage(1); fetchWorkflows(); }}>Apply</button>
        </div>
      </div>

      {infoMsg && <div className="alert-success" role="status">{infoMsg}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      {loading ? (
        <div className="text-muted">Loading workflows…</div>
      ) : (
        <>
          {workflows.length === 0 ? (
            <div className="alert-error" role="status">No workflows found. <Link to="/create-workflow">Create one</Link>.</div>
          ) : (
            <div className="tile-grid" role="list">
              {workflows.map(w => (
                <div className="tile" key={w._id} role="listitem">

                  <div className="tile-actions-dot" onClick={() => toggleTileMenu(w._id)} aria-haspopup="true" aria-expanded={openTileMenuId === w._id}>
                    <span className="dot" />
                    <span className="dot" />
                    <span className="dot" />
                  </div>

                  <div className="tile-header">
                    <h3 className="tile-title">{w.name}</h3>
                  </div>

                  <div className="tile-desc">{w.description || 'No description provided.'}</div>

                  <div className="tile-timestamp">{formatTimestamp(w.updatedAt)}</div>

                  <div className="tile-draft-btn">Draft</div>

                  {openTileMenuId === w._id && (
                    <div className="tile-menu" role="menu">
                      <button onClick={() => { setOpenTileMenuId(null); nav(`/workflows/${w._id}`); }}>View</button>
                      <button onClick={() => { setOpenTileMenuId(null); nav(`/workflows/${w._id}`); }}>Edit</button>
                      <button onClick={() => openConfirmDelete(w._id)} style={{ color: '#cc0000' }}>Delete</button>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}

          <div className="toolbar" aria-hidden style={{ marginTop: 16, justifyContent: 'space-between' }}>
            <div className="text-muted">Showing {workflows.length} of {total}</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button className="btn" onClick={() => setPage(1)} disabled={page === 1}>First</button>
              <button className="btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Prev</button>
              <div className="text-muted">Page {page} / {totalPages}</div>
              <button className="btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next</button>
              <button className="btn" onClick={() => setPage(totalPages)} disabled={page === totalPages}>Last</button>
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Delete workflow"
        message="Are you sure you want to delete this workflow?"
        onConfirm={doDelete}
        onCancel={() => setConfirmOpen(false)}
        confirmLabel="Delete"
        cancelLabel="Cancel"
      />
    </div>
  );
}
