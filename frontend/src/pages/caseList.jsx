import React, { useEffect, useState } from 'react'
import api from '../api'
import { Link } from 'react-router-dom'

export default function caseList(){
  const [cases, setCases] = useState([])
  useEffect(() => { fetchCases() }, [])
  async function fetchCases(){
    try {
      const r = await api.get('/cases')
      setCases(r.data)
    } catch (err) {
      console.error(err)
      setCases([])
    }
  }
  return (
    <div>
      <h2>Cases</h2>
      <table border="1" cellPadding="8">
        <thead><tr><th>Title</th><th>Stage</th><th>Assigned</th></tr></thead>
        <tbody>
          {cases.map(c => (
            <tr key={c._id}>
              <td><Link to={`/cases/${c._id}`}>{c.title}</Link></td>
              <td>{c.stage}</td>
              <td>{c.assignedTo?.name || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
