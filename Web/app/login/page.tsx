'use client';

export default function LoginPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const loginUrl = `${apiUrl}/auth/discord/start`;

  return (
    <main style={{ padding: '2rem', maxWidth: 400, margin: '0 auto' }}>
      <h1>Log in</h1>
      <p style={{ marginTop: '1rem' }}>
        <a href={loginUrl}>Log in with Discord</a>
      </p>
    </main>
  );
}
