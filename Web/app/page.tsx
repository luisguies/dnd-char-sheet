import Link from 'next/link';

export default function HomePage() {
  return (
    <main style={{ padding: '2rem', maxWidth: 800, margin: '0 auto' }}>
      <h1>D&D 5e DM Dashboard</h1>
      <p style={{ marginTop: '1rem' }}>
        Sign in to manage campaigns and view character sheets in real time.
      </p>
      <p style={{ marginTop: '1rem' }}>
        <Link href="/login">Log in with Discord</Link>
        {' · '}
        <Link href="/dashboard">Dashboard</Link>
      </p>
    </main>
  );
}
