import { useState } from 'react';
import API, { errorMessage } from '../lib/api';

export default function NoteList({ notes = [], refresh }) {
  const [editing, setEditing] = useState(null); // { id, title, content }
  const [err, setErr] = useState('');

  async function run(request, fallback) {
    setErr('');
    try {
      await request();
    } catch (error) {
      setErr(errorMessage(error, fallback));
      return false;
    }
    if (refresh) refresh();
    return true;
  }

  function deleteNote(id) {
    if (!confirm('Delete note?')) return;
    run(() => API.delete(`/notes/${id}`), 'Could not delete the note');
  }

  async function saveEdit(e) {
    e.preventDefault();
    const { id, title, content } = editing;
    if (await run(() => API.put(`/notes/${id}`, { title, content }), 'Could not update the note')) {
      setEditing(null);
    }
  }

  return (
    <div className="mt-4">
      {err && <div className="text-red-600 mb-2">{err}</div>}
      {notes.length === 0 && <div>No notes yet</div>}
      {notes.map(n => (
        <div key={n._id} className="p-3 bg-white rounded shadow mb-2">
          {editing?.id === n._id ? (
            <form onSubmit={saveEdit}>
              <input required aria-label="Title" value={editing.title} onChange={e=>setEditing({ ...editing, title: e.target.value })} className="w-full p-2 border mb-2"/>
              <textarea aria-label="Content" value={editing.content} onChange={e=>setEditing({ ...editing, content: e.target.value })} className="w-full p-2 border mb-2"/>
              <button className="px-2 py-1 mr-2 bg-green-600 text-white rounded">Save</button>
              <button type="button" onClick={()=>setEditing(null)} className="px-2 py-1 bg-gray-200 rounded">Cancel</button>
            </form>
          ) : (
            <div className="flex justify-between">
              <div>
                <h4 className="font-semibold">{n.title}</h4>
                <p className="text-sm whitespace-pre-wrap">{n.content}</p>
              </div>
              <div className="shrink-0">
                <button onClick={()=>setEditing({ id: n._id, title: n.title, content: n.content })} className="px-2 py-1 mr-2 bg-yellow-400 rounded">Edit</button>
                <button onClick={()=>deleteNote(n._id)} className="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
