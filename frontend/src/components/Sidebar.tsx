import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DocMeta, listDocumentsRequest } from "../api/documents";

const statusColor: Record<string, string> = {
  ready: "bg-green-100 text-green-700",
  processing: "bg-amber-100 text-amber-700",
  failed: "bg-red-100 text-red-700",
};

const Sidebar = () => {
  const [docs, setDocs] = useState<DocMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const { documentId } = useParams();

  useEffect(() => {
    listDocumentsRequest()
      .then(setDocs)
      .finally(() => setLoading(false));
  }, []);

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200 bg-white">
      <div className="p-4">
        <Link
          to="/upload"
          className="block w-full rounded-md bg-brand-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-brand-700"
        >
          + Upload PDF
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {loading && <p className="px-2 text-sm text-slate-400">Loading documents...</p>}
        {!loading && docs.length === 0 && (
          <p className="px-2 text-sm text-slate-400">No documents yet.</p>
        )}
        {docs.map((doc) => (
          <Link
            key={doc._id}
            to={`/chat/${doc._id}`}
            className={`mb-1 block rounded-md px-2 py-2 text-sm hover:bg-slate-50 ${
              documentId === doc._id ? "bg-brand-50 text-brand-700" : "text-slate-700"
            }`}
          >
            <div className="truncate font-medium">{doc.originalName}</div>
            <span
              className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${
                statusColor[doc.status] || "bg-slate-100 text-slate-600"
              }`}
            >
              {doc.status}
            </span>
          </Link>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
