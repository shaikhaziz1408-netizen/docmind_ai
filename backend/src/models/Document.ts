import mongoose, { Document as MongooseDocument, Schema, Types } from "mongoose";

export type DocStatus = "processing" | "ready" | "failed";

export interface IDocument extends MongooseDocument {
  user: Types.ObjectId;
  originalName: string;
  storedFilename: string;
  filePath: string;
  numPages: number;
  status: DocStatus;
  errorMessage?: string;
}

const documentSchema = new Schema<IDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalName: { type: String, required: true },
    storedFilename: { type: String, required: true },
    filePath: { type: String, required: true },
    numPages: { type: Number, default: 0 },
    status: { type: String, enum: ["processing", "ready", "failed"], default: "processing" },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IDocument>("Document", documentSchema);
