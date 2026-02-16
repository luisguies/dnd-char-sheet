'use client';

import Link from 'next/link';
import { clearAuth } from '@/lib/auth';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <nav style={{ padding: '1rem 2rem', borderBottom: '1px solid #eee' }}>
        <Link href="/dashboard">Dashboard</Link>
        {' · '}
        <Link href="/">Home</Link>
        {' · '}
        <button type="button" onClick={() => { clearAuth(); window.location.href = '/'; }}>Log out</button>
      </nav>
      {children}
    </div>
  );
}
