const OPENAI_EMBEDDING_URL = "https://api.openai.com/v1/embeddings";
const EMBEDDING_MODEL = "text-embedding-3-small";

const getApiKey = (): string => {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set in environment variables");
  return key;
};

/**
 * Embeds a single string.
 */
export const embedText = async (text: string): Promise<number[]> => {
  const embeddings = await embedTexts([text]);
  return embeddings[0];
};

/**
 * Embeds multiple strings in one API call (OpenAI supports batching via array input).
 * Batches internally at 100 inputs per request to stay well under request limits.
 */
export const embedTexts = async (texts: string[]): Promise<number[][]> => {
  const apiKey = getApiKey();
  const BATCH_SIZE = 100;
  const results: number[][] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);

    const response = await fetch(OPENAI_EMBEDDING_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: EMBEDDING_MODEL,
        input: batch,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI embeddings request failed (${response.status}): ${errText}`);
    }

    const data = await response.json();
    const batchEmbeddings = data.data
      .sort((a: any, b: any) => a.index - b.index)
      .map((d: any) => d.embedding as number[]);

    results.push(...batchEmbeddings);
  }

  return results;
};
