import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'DLIMS - Driving License Information Management System',
  description: 'Driving License Information Management System - Punjab License Verification Portal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
