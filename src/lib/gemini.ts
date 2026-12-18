import type { SourceLink } from "@/types/investment";

interface GeminiGroundedResponse {
  text: string;
  groundingSources: SourceLink[];
}

export async function callGeminiWithSearch(
  systemInstruction: string,
  userPrompt: string
): Promise<GeminiGroundedResponse> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    throw new Error("MISSING_GEMINI_API_KEY");
  }

  const isVertexExpressKey = apiKey.startsWith("AQ.");

  const vertexEndpoint = `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const aiStudioEndpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const attemptCall = async (useVertex: boolean) => {
    const endpoint = useVertex ? vertexEndpoint : aiStudioEndpoint;
    const payload = useVertex
      ? {
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          tools: [{ googleSearch: {} }],
          generationConfig: {
            temperature: 0.3,
          },
        }
      : {
          system_instruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          tools: [{ google_search: {} }],
          generationConfig: {
            temperature: 0.3,
          },
        };

    return fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  };

  let res = await attemptCall(isVertexExpressKey);

  // Fallback to the other endpoint if auth/route fails
  if (!res.ok && (res.status === 400 || res.status === 401 || res.status === 403 || res.status === 404)) {
    const fallbackRes = await attemptCall(!isVertexExpressKey);
    if (fallbackRes.ok) {
      res = fallbackRes;
    }
  }

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(`Gemini API error (${res.status}): ${errBody.slice(0, 240)}`);
  }

  const data = await res.json();
  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts ?? [];
  const text = parts
    .map((p: { text?: string }) => p.text ?? "")
    .join("\n")
    .trim();

  const groundingChunks =
    candidate?.groundingMetadata?.groundingChunks ?? [];

  const seen = new Set<string>();
  const groundingSources: SourceLink[] = [];
  for (const chunk of groundingChunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (typeof uri === "string" && uri.startsWith("http") && !seen.has(uri)) {
      seen.add(uri);
      groundingSources.push({
        title: typeof title === "string" && title.trim() ? title.trim() : uri,
        url: uri,
      });
    }
  }

  return { text, groundingSources };
}

export function extractJsonObject<T>(rawText: string): T {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Could not locate JSON object in AI response");
  }

  const jsonSlice = candidate.slice(firstBrace, lastBrace + 1);
  return JSON.parse(jsonSlice) as T;
}
