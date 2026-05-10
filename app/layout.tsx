import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Safety Connect MVP',
  description: 'Consent-based safety sharing app'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
