import { Request, Response } from "express";
import DocumentModel from "../models/Document";
import ChatMessage from "../models/ChatMessage";
import { embedText } from "../services/embeddingService";
import { retrieveTopChunks } from "../services/retrievalService";
import { answerFromContext } from "../services/llmService";

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { documentId } = req.params;
    const { message } = req.body;

    if (!message || typeof message !== "string" || message.trim().length === 0) {
      return res.status(400).json({ message: "message is required" });
    }

    const doc = await DocumentModel.findOne({ _id: documentId, user: req.user!.id });
    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.status !== "ready") {
      return res.status(409).json({ message: `Document is not ready yet (status: ${doc.status})` });
    }

    await ChatMessage.create({
      document: doc._id,
      user: req.user!.id,
      role: "user",
      content: message,
    });

    const queryEmbedding = await embedText(message);
    const topChunks = await retrieveTopChunks(doc._id, queryEmbedding, 5);

    const answer = await answerFromContext({
      question: message,
      contextChunks: topChunks.map((c) => c.text),
    });

    const assistantMessage = await ChatMessage.create({
      document: doc._id,
      user: req.user!.id,
      role: "assistant",
      content: answer,
    });

    res.status(201).json({
      answer,
      message: assistantMessage,
      sources: topChunks.map((c) => ({ text: c.text, score: c.score })),
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Failed to generate answer" });
  }
};

export const getHistory = async (req: Request, res: Response) => {
  try {
    const { documentId } = req.params;

    const doc = await DocumentModel.findOne({ _id: documentId, user: req.user!.id });
    if (!doc) return res.status(404).json({ message: "Document not found" });

    const messages = await ChatMessage.find({ document: documentId, user: req.user!.id }).sort({
      createdAt: 1,
    });

    res.json({ messages });
  } catch (err: any) {
    res.status(500).json({ message: err.message || "Failed to fetch chat history" });
  }
};
