import { useState } from 'react';
import API from '../lib/api';

export default function NoteForm({ onSaved }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  async function submit(e){
    e.preventDefault();
    await API.post('/notes', { title, content });
    setTitle(''); setContent('');
    if (onSaved) onSaved();
  }

  return (
    <form onSubmit={submit} className="bg-white p-4 rounded shadow">
      <h3 className="text-lg mb-2">New Note</h3>
      <input required placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} className="w-full p-2 border mb-2"/>
      <textarea placeholder="Content" value={content} onChange={e=>setContent(e.target.value)} className="w-full p-2 border mb-2"/>
      <button className="px-3 py-2 bg-green-600 text-white rounded">Add</button>
    </form>
  );
}
