import mongoose, { Document as MongooseDocument, Schema, Types } from "mongoose";

export interface IChunk extends MongooseDocument {
  document: Types.ObjectId;
  user: Types.ObjectId;
  chunkIndex: number;
  text: string;
  embedding: number[];
}

const chunkSchema = new Schema<IChunk>(
  {
    document: { type: Schema.Types.ObjectId, ref: "Document", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    chunkIndex: { type: Number, required: true },
    text: { type: String, required: true },
    embedding: { type: [Number], required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IChunk>("Chunk", chunkSchema);
