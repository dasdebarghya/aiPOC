import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api'

export default function caseDetails(){
  const { id } = useParams();
  const [data, setData] = useState(null)
  const [note, setNote] = useState('')
  useEffect(() => { fetch() }, [])
  async function fetch(){
    const r = await api.get(`/cases/${id}`)
    setData(r.data)
  }
  async function addNote(){
    await api.post(`/cases/${id}/notes`, { text: note })
    setNote('')
    fetch()
  }
  async function moveTo(next){
    await api.put(`/cases/${id}/stage`, { stage: next })
    fetch()
  }
  if(!data) return <div>Loading...</div>
  return (
    <div>
      <h2>{data.case.title}</h2>
      <p>{data.case.description}</p>
      <p>Stage: {data.case.stage}</p>
      <div>
        <button onClick={() => moveTo('gathering-info')}>Move to Gathering Info</button>
        <button onClick={() => moveTo('conclusion')}>Move to Conclusion</button>
      </div>
      <hr/>
      <h3>Notes</h3>
      <div>
        <textarea value={note} onChange={e => setNote(e.target.value)} />
        <button onClick={addNote}>Add Note</button>
      </div>
      <ul>
        {data.notes.map(n => <li key={n._id}>{n.text} — {new Date(n.createdAt).toLocaleString()}</li>)}
      </ul>
    </div>
  )
}
