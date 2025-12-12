import API from '../lib/api';

export default function NoteList({ notes = [], refresh }) {
  async function deleteNote(id) {
    if (!confirm('Delete note?')) return;
    await API.delete(`/notes/${id}`);
    if (refresh) refresh();
  }
  return (
    <div className="mt-4">
      {notes.length === 0 && <div>No notes yet</div>}
      {notes.map(n => (
        <div key={n._id} className="p-3 bg-white rounded shadow mb-2">
          <div className="flex justify-between">
            <div>
              <h4 className="font-semibold">{n.title}</h4>
              <p className="text-sm">{n.content}</p>
            </div>
            <div>
              <button className="px-2 py-1 mr-2 bg-yellow-400 rounded">Edit</button>
              <button onClick={()=>deleteNote(n._id)} className="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
