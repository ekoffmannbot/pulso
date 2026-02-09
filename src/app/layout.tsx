import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Navbar } from '@/components/layout/Navbar';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

export const metadata: Metadata = {
  title: 'PULSO — Inteligencia de Mercado Público',
  description: 'Decide mejor qué licitaciones postular',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${mono.variable}`}>
      <body className="bg-pulso-bg text-pulso-text font-sans min-h-screen">
        <Navbar />
        <main className="max-w-[960px] mx-auto px-4 md:px-6 pb-20">
          {children}
        </main>
      </body>
    </html>
  );
}
