import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Index Options & Targets',
  description: 'Guess options and future targets for an index',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container py-8">{children}</div>
      </body>
    </html>
  );
}
