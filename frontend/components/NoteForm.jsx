import { useState } from 'react';
import API, { errorMessage } from '../lib/api';

export default function NoteForm({ onSaved }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const [err, setErr] = useState('');

  async function submit(e){
    e.preventDefault();
    setErr('');
    try {
      await API.post('/notes', { title, content });
    } catch (error) {
      setErr(errorMessage(error, 'Could not save the note'));
      return;
    }
    setTitle(''); setContent('');
    if (onSaved) onSaved();
  }

  return (
    <form onSubmit={submit} className="bg-white p-4 rounded shadow">
      <h3 className="text-lg mb-2">New Note</h3>
      {err && <div className="text-red-600 mb-2">{err}</div>}
      <input required placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} className="w-full p-2 border mb-2"/>
      <textarea placeholder="Content" value={content} onChange={e=>setContent(e.target.value)} className="w-full p-2 border mb-2"/>
      <button className="px-3 py-2 bg-green-600 text-white rounded">Add</button>
    </form>
  );
}
