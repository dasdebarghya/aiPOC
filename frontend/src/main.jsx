import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App'
import CreateWorkflow from './pages/CreateWorkflow'
import WorkflowList from './pages/WorkflowList'
import WorkflowDetails from './pages/workflowDetails'
import CaseList from './pages/CaseList'
import CaseDetails from './pages/CaseDetails'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<WorkflowList />} />
          <Route path="create-workflow" element={<CreateWorkflow />} />
          <Route path="workflows" element={<WorkflowList />} />
          <Route path="cases" element={<CaseList />} />
          <Route path="workflows/:id" element={<WorkflowDetails />} />
          <Route path="cases/:id" element={<CaseDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
