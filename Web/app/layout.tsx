import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'D&D 5e DM Dashboard',
  description: 'Dungeon Master dashboard for D&D 5e character sheets',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
