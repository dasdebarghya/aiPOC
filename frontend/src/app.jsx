import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import './css/styles.css';

export default function App(){
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const nav = useNavigate();

  useEffect(() => {
    function onDoc(e){
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function onNavigate(path){
    setOpen(false);
    nav(path);
  }

  return (
    <div>
      <header className="app-header">
        <h1>AI Workflow Management </h1>

        <div className="dropdown-wrap" ref={wrapperRef}>
          <button
            className="btn btn-primary btn-hamburger"
            aria-haspopup="true"
            aria-expanded={open}
            onClick={() => setOpen(s => !s)}
            title="Actions"
          >
            <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden>
              <rect x="0" y="1" width="18" height="2" rx="1" fill="#fff"/>
              <rect x="0" y="5" width="18" height="2" rx="1" fill="#fff"/>
              <rect x="0" y="9" width="18" height="2" rx="1" fill="#fff"/>
            </svg>
          </button>

          {open && (
            <div className="dropdown-menu" role="menu">
              <button className="dropdown-item" onClick={() => onNavigate('/cases')}>Cases</button>
              <button className="dropdown-item" onClick={() => onNavigate('/create-workflow')}>Create Workflow</button>
              <button className="dropdown-item" onClick={() => onNavigate('/workflows')}>Workflows</button>
            </div>
          )}
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
