/**
 * Splits raw text into overlapping word-based chunks.
 * Simple sliding window - no sentence/paragraph awareness.
 * Good enough for a demo, not tuned for retrieval quality.
 */
export const chunkText = (
  text: string,
  chunkSizeWords = 220,
  overlapWords = 40
): string[] => {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  if (words.length === 0) return [];

  const chunks: string[] = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + chunkSizeWords, words.length);
    const chunk = words.slice(start, end).join(" ").trim();
    if (chunk.length > 0) chunks.push(chunk);
    if (end === words.length) break;
    start += chunkSizeWords - overlapWords;
  }

  return chunks;
};
