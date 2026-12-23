import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) setAllowed(true);
    else router.replace('/');
  }, []);
  return allowed ? children : null;
}
