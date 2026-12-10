import { Suspense } from "react";
import { signIn, auth } from "@/lib/auth";
import Link from "next/link";

// 1. The dynamic part that reads cookies
async function AuthButton() {
  const session = await auth();

  if (session?.user) {
    return (
      <Link
        href="/chat"
        className="inline-flex bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors text-lg"
      >
        Go to Chat
      </Link>
    );
  }

  return (
    <form
      action={async () => {
        "use server";
        await signIn("github");
      }}
    >
      <button
        type="submit"
        className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors text-lg"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
        </svg>
        Sign in with GitHub
      </button>
    </form>
  );
}

// 2. The static shell that builds instantly
export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-73px)] px-4 text-center">
      <div className="max-w-2xl">
        <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 mb-6">
          Chat with your <span className="text-blue-600">Documents</span>
        </h1>
        <p className="text-lg text-gray-600 mb-10">
          Upload PDFs, text files, or markdown. Ask questions in plain English. 
          Get answers grounded in your own data, with exact citations.
        </p>

        <Suspense fallback={<div className="h-12 w-56 mx-auto bg-gray-200 animate-pulse rounded-lg"></div>}>
          <AuthButton />
        </Suspense>
      </div>
    </div>
  );
}
