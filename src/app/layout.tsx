import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Who Wants to Be a Millionaire — Naira Edition',
  description:
    'Interactive Voice & Click Game Show Platform with Admin Dashboard, AI Questions, Phone a Friend, 50:50, and Live QR Audience Voting',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-amber-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
