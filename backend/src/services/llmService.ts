const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const CHAT_MODEL = "gpt-4o-mini";

const getApiKey = (): string => {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not set in environment variables");
  return key;
};

export interface AnswerParams {
  question: string;
  contextChunks: string[];
}

/**
 * Answers a question strictly grounded in the provided document context chunks.
 * If the context doesn't contain the answer, the model is instructed to say so
 * rather than hallucinate.
 */
export const answerFromContext = async ({ question, contextChunks }: AnswerParams): Promise<string> => {
  const apiKey = getApiKey();

  const context = contextChunks
    .map((chunk, i) => `[Excerpt ${i + 1}]\n${chunk}`)
    .join("\n\n");

  const systemPrompt =
    "You are DocMind AI, an assistant that answers questions using ONLY the provided " +
    "document excerpts. If the excerpts don't contain enough information to answer, " +
    "say so explicitly instead of guessing. Be concise and cite excerpt numbers " +
    "like [Excerpt 2] when relevant.";

  const userPrompt = `Document excerpts:\n\n${context}\n\nQuestion: ${question}`;

  const response = await fetch(OPENAI_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: CHAT_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.2,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI chat completion failed (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "No answer generated.";
};
