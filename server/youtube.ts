import { invokeLLM } from "./_core/llm";

export interface YouTubeContent {
  titles: string[];
  description: string;
}

/**
 * Generate YouTube viral titles and description using Gemini
 */
export async function generateYouTubeContent(
  scriptText: string
): Promise<YouTubeContent> {
  const systemPrompt = `You are an expert YouTube content strategist specializing in deep, thoughtful content similar to Dan Koe, Ali Abdaal, and minimalist creators. Your task is to analyze a blog script and generate:

1. Three viral YouTube titles that focus on:
   - Depth and intellectual curiosity
   - Counter-intuitive angles that challenge assumptions
   - Minimalist, clean phrasing (no clickbait, no excessive punctuation)

2. A video description that includes:
   - A compelling hook paragraph (2-3 sentences)
   - Timecodes placeholder section (use [00:00] format with placeholder topics)
   - 3-5 relevant SEO keywords naturally integrated
   - A brief call-to-action

Style guidelines:
- Titles should be 50-70 characters max
- Avoid ALL CAPS, excessive emojis, or clickbait phrases
- Focus on curiosity gaps and intellectual appeal
- Use simple, powerful words`;

  const userPrompt = `Analyze this blog script and generate YouTube content:

---
${scriptText}
---

Respond in JSON format with this exact structure:
{
  "titles": ["title1", "title2", "title3"],
  "description": "full description text with timecodes and SEO keywords"
}`;

  const result = await invokeLLM({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "youtube_content",
        strict: true,
        schema: {
          type: "object",
          properties: {
            titles: {
              type: "array",
              items: { type: "string" },
              description: "Three viral YouTube titles",
            },
            description: {
              type: "string",
              description: "Video description with timecodes and SEO keywords",
            },
          },
          required: ["titles", "description"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = result.choices[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new Error("Failed to generate YouTube content");
  }

  return JSON.parse(content) as YouTubeContent;
}
