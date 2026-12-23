import { useEffect, useState } from 'react';
import API, { errorMessage } from '../lib/api';
import ProtectedRoute from '../components/ProtectedRoute';
import NoteList from '../components/NoteList';
import NoteForm from '../components/NoteForm';

export default function Dashboard(){
  const [profile, setProfile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');

  async function loadProfile(){
    try {
      const res = await API.get('/auth/me');
      setProfile(res.data);
    } catch (error) {
      setErr(errorMessage(error, 'Could not load your profile'));
    }
  }
  async function loadNotes(){
    setErr('');
    try {
      const res = await API.get('/notes', { params: { q }});
      setNotes(res.data);
    } catch (error) {
      setErr(errorMessage(error, 'Could not load notes'));
    }
  }

  useEffect(()=>{
    if (!localStorage.getItem('token')) return;
    loadProfile(); loadNotes();
  }, []);

  return (
    <ProtectedRoute>
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl">Dashboard</h1>
          <div>
            <span className="mr-4">{profile?.name}</span>
            <button onClick={()=>{
              localStorage.removeItem('token'); location.href = '/';
            }} className="px-3 py-1 bg-red-500 text-white rounded">Logout</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <NoteForm onSaved={loadNotes} />
            <div className="mt-4">
              <input placeholder="Search notes" value={q} onChange={e=>setQ(e.target.value)} className="p-2 border w-full"/>
              <button className="mt-2 p-2 bg-blue-600 text-white rounded" onClick={loadNotes}>Search</button>
              {err && <div className="mt-2 text-red-600">{err}</div>}
              <NoteList notes={notes} refresh={loadNotes} />
            </div>
          </div>
          <div className="p-4 bg-white rounded shadow">
            <h2 className="text-lg mb-2">Profile</h2>
            <p><strong>Name:</strong> {profile?.name}</p>
            <p><strong>Email:</strong> {profile?.email}</p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
