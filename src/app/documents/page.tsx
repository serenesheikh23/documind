"use client";

import { useEffect, useState, useRef } from "react";

type Doc = {
  id: string;
  title: string;
  status: "processing" | "ready" | "failed";
  error_message?: string;
  created_at: string;
};

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const loadDocs = async () => {
    const res = await fetch("/api/documents");
    if (res.ok) {
      const data = await res.json();
      setDocs(data.documents || []);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDocs();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    await fetch("/api/documents", { method: "POST", body: formData });
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDocs();
  };

  return (
    <div className="max-w-3xl mx-auto p-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Your Documents</h1>
        <div>
          <input type="file" ref={fileRef} onChange={handleUpload} className="hidden" accept=".pdf,.txt,.md" />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 text-sm font-medium transition-colors"
          >
            {uploading ? "Uploading & Processing..." : "Upload File"}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-100">
        {docs.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No documents yet. Upload a PDF, TXT, or MD file.</div>
        ) : (
          docs.map((doc) => (
            <div key={doc.id} className="p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{doc.title}</p>
                <p className="text-xs text-gray-400">Added {new Date(doc.created_at).toLocaleDateString()}</p>
                {doc.error_message && <p className="text-xs text-red-500 mt-1">{doc.error_message}</p>}
              </div>
              <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                doc.status === "ready" ? "bg-green-100 text-green-700" :
                doc.status === "failed" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
              }`}>
                {doc.status.toUpperCase()}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
