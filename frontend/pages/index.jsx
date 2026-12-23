import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import API, { errorMessage } from '../lib/api';

export default function Login() {
  const router = useRouter();
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [err,setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      router.push('/dashboard');
    } catch (error) {
      setErr(errorMessage(error, 'Login failed'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <form onSubmit={submit} className="p-8 bg-white rounded shadow w-full max-w-md">
        <h2 className="text-2xl mb-4">Login</h2>
        {err && <div className="text-red-600 mb-2">{err}</div>}
        <input className="w-full p-2 border mb-2" placeholder="Email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full p-2 border mb-4" placeholder="Password" type="password" required value={password} onChange={e=>setPassword(e.target.value)} />
        <button className="w-full p-2 bg-blue-600 text-white rounded">Login</button>
        <p className="mt-4 text-sm text-center">No account? <Link href="/register" className="text-blue-600">Register</Link></p>
      </form>
    </div>
  );
}
