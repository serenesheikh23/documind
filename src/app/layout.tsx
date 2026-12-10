import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DocuMind AI",
  description: "Chat with your documents",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900 h-screen flex flex-col`}>
        <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600 tracking-tight">DocuMind AI</Link>
          <div className="flex gap-4">
            <Link href="/documents" className="text-sm font-medium text-gray-600 hover:text-blue-600">Documents</Link>
            <Link href="/chat" className="text-sm font-medium text-gray-600 hover:text-blue-600">Chat</Link>
          </div>
        </nav>
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </body>
    </html>
  );
}
