import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DocuMind AI",
  description: "Chat with your documents",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();

  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 text-gray-900 h-screen flex flex-col`}>
        <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-blue-600 tracking-tight">DocuMind AI</Link>
          <div className="flex items-center gap-6">
            {session?.user ? (
              <>
                <Link href="/documents" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Documents</Link>
                <Link href="/chat" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">Chat</Link>
                <div className="h-4 w-px bg-gray-300"></div>
                <span className="text-sm text-gray-500">{session.user.name}</span>
                <form action={async () => {
                  "use server";
                  await signOut();
                }}>
                  <button className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors">Sign Out</button>
                </form>
              </>
            ) : (
              <Link href="/api/auth/signin" className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">Sign In</Link>
            )}
          </div>
        </nav>
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </body>
    </html>
  );
}
