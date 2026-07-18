import api from "./axios";

export type DocStatus = "processing" | "ready" | "failed";

export interface DocMeta {
  _id: string;
  originalName: string;
  numPages: number;
  status: DocStatus;
  errorMessage?: string;
  createdAt: string;
}

export const listDocumentsRequest = async () => {
  const res = await api.get<{ documents: DocMeta[] }>("/documents");
  return res.data.documents;
};

export const getDocumentRequest = async (id: string) => {
  const res = await api.get<{ document: DocMeta }>(`/documents/${id}`);
  return res.data.document;
};

export const uploadDocumentRequest = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post<{ document: DocMeta }>("/documents", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.document;
};

export const deleteDocumentRequest = async (id: string) => {
  await api.delete(`/documents/${id}`);
};
