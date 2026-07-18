import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { DocMeta, listDocumentsRequest, deleteDocumentRequest } from "../api/documents";

const statusColor: Record<string, string> = {
  ready: "bg-green-100 text-green-700",
  processing: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
};

const Dashboard = () => {
  const [docs, setDocs] = useState<DocMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    listDocumentsRequest()
      .then(setDocs)
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this document and its chat history?")) return;
    await deleteDocumentRequest(id);
    load();
  };

  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-slate-900">Your documents</h1>
            <Link
              to="/upload"
              className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              + Upload PDF
            </Link>
          </div>

          {loading && <p className="text-slate-500">Loading...</p>}
          {!loading && docs.length === 0 && (
            <p className="text-slate-500">No documents yet. Upload one to get started.</p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {docs.map((doc) => (
              <div key={doc._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <h3 className="truncate font-medium text-slate-900">{doc.originalName}</h3>
                  <span
                    className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium ${
                      statusColor[doc.status] || "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {doc.status}
                  </span>
                </div>
                <p className="mb-3 text-xs text-slate-500">
                  {doc.numPages ? `${doc.numPages} pages` : "Processing..."}
                </p>
                {doc.status === "failed" && doc.errorMessage && (
                  <p className="mb-3 text-xs text-red-600">{doc.errorMessage}</p>
                )}
                <div className="flex gap-2">
                  <Link
                    to={`/chat/${doc._id}`}
                    className="flex-1 rounded-md bg-brand-50 px-3 py-1.5 text-center text-sm font-medium text-brand-700 hover:bg-brand-100"
                  >
                    Chat
                  </Link>
                  <button
                    onClick={() => handleDelete(doc._id)}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
