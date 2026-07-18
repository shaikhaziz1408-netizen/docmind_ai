import { Request, Response } from "express";
import fs from "fs";
import DocumentModel from "../models/Document";
import Chunk from "../models/Chunk";
import ChatMessage from "../models/ChatMessage";
import { extractTextFromPdf } from "../services/pdfService";
import { embedTexts } from "../services/embeddingService";
import { chunkText } from "../utils/chunkText";

export const uploadDocument = async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ message: "No PDF file uploaded (field name must be 'file')" });
  }

  let doc;
  try {
    doc = await DocumentModel.create({
      user: req.user!.id,
      originalName: file.originalname,
      storedFilename: file.filename,
      filePath: file.path,
      status: "processing",
    });

    // Processed synchronously for simplicity - blocks the request until done.
    // For large PDFs or many concurrent uploads, move this to a background job/queue.
    const { text, numPages } = await extractTextFromPdf(file.path);

    if (!text || text.trim().length === 0) {
      doc.status = "failed";
      doc.errorMessage = "Could not extract any text from this PDF (it may be scanned/image-only).";
      await doc.save();
      return res.status(422).json({ message: doc.errorMessage, document: doc });
    }

    const textChunks = chunkText(text);
    const embeddings = await embedTexts(textChunks);

    const chunkDocs = textChunks.map((chunkStr, i) => ({
      document: doc!._id,
      user: req.user!.id,
      chunkIndex: i,
      text: chunkStr,
      embedding: embeddings[i],
    }));

    await Chunk.insertMany(chunkDocs);

    doc.numPages = numPages;
    doc.status = "ready";
    await doc.save();

    res.status(201).json({ document: doc });
  } catch (err: any) {
    if (doc) {
      doc.status = "failed";
      doc.errorMessage = err.message;
      await doc.save().catch(() => {});
    }
    res.status(500).json({ message: err.message || "Failed to process PDF" });
  }
};

export const listDocuments = async (req: Request, res: Response) => {
  try {
    const docs = await DocumentModel.find({ user: req.user!.id }).sort({ createdAt: -1 });
    res.json({ documents: docs });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Failed to list documents" });
  }
};

export const getDocument = async (req: Request, res: Response) => {
  try {
    const doc = await DocumentModel.findOne({ _id: req.params.id, user: req.user!.id });
    if (!doc) return res.status(404).json({ message: "Document not found" });
    res.json({ document: doc });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Failed to fetch document" });
  }
};

export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const doc = await DocumentModel.findOne({ _id: req.params.id, user: req.user!.id });
    if (!doc) return res.status(404).json({ message: "Document not found" });

    await Chunk.deleteMany({ document: doc._id });
    await ChatMessage.deleteMany({ document: doc._id });

    if (fs.existsSync(doc.filePath)) {
      fs.unlinkSync(doc.filePath);
    }

    await doc.deleteOne();
    res.json({ message: "Document deleted" });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Failed to delete document" });
  }
};
