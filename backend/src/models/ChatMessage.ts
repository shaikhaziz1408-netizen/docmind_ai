import mongoose, { Document as MongooseDocument, Schema, Types } from "mongoose";

export type ChatRole = "user" | "assistant";

export interface IChatMessage extends MongooseDocument {
  document: Types.ObjectId;
  user: Types.ObjectId;
  role: ChatRole;
  content: string;
}

const chatMessageSchema = new Schema<IChatMessage>(
  {
    document: { type: Schema.Types.ObjectId, ref: "Document", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IChatMessage>("ChatMessage", chatMessageSchema);
