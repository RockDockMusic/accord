import type { Metadata } from 'next';
import { Libre_Caslon_Display, Inter, Anonymous_Pro } from 'next/font/google';
import './globals.css';

const display = Libre_Caslon_Display({
  weight: ['400'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

const mono = Anonymous_Pro({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ACCORD - a round-table summit settled by an AI Mediator',
  description:
    'ACCORD is an on-chain round-table summit on GenLayer. Two to four parties seat their private interests on a shared dilemma. An AI Mediator synthesizes one compromise across every seat and rules the table ACCORD or IMPASSE with a per-seat satisfaction score, under validator consensus.',
  openGraph: {
    title: 'ACCORD',
    description:
      'Seat your parties, state your interests, convene the table. An on-chain AI Mediator synthesizes one compromise for everyone at once, ruled under validator consensus on GenLayer Bradbury Testnet.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ACCORD',
    description:
      'A round-table summit settled by an AI Mediator. One compromise, synthesized across every seat, under on-chain consensus.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
