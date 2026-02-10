import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    id: "mock-id",
    created: Date.now(),
    model: "gemini-2.5-flash",
    choices: [
      {
        index: 0,
        message: {
          role: "assistant",
          content: JSON.stringify({
            titles: [
              "The Hidden Truth About Productivity Nobody Talks About",
              "Why Working Less Actually Gets You More",
              "The Minimalist Approach to Deep Work",
            ],
            description: `In this video, we explore the counterintuitive principles of deep work and minimalism.

[00:00] Introduction
[02:30] The Problem with Hustle Culture
[08:15] The Minimalist Solution
[15:00] Practical Implementation
[20:00] Conclusion

Keywords: productivity, deep work, minimalism, focus, intentional living

Subscribe for more insights on intentional productivity.`,
          }),
        },
        finish_reason: "stop",
      },
    ],
  }),
}));

describe("YouTube Content Generator", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates three viral titles", async () => {
    const { generateYouTubeContent } = await import("./youtube");

    const result = await generateYouTubeContent(
      "This is a sample blog post about productivity and minimalism. It discusses how working less can actually lead to better results."
    );

    expect(result.titles).toHaveLength(3);
    expect(result.titles.every((t) => typeof t === "string")).toBe(true);
  });

  it("generates a description with timecodes", async () => {
    const { generateYouTubeContent } = await import("./youtube");

    const result = await generateYouTubeContent(
      "This is a sample blog post about productivity and minimalism."
    );

    expect(result.description).toBeDefined();
    expect(typeof result.description).toBe("string");
    // Check for timecode format [00:00]
    expect(result.description).toMatch(/\[\d{2}:\d{2}\]/);
  });

  it("includes SEO keywords in description", async () => {
    const { generateYouTubeContent } = await import("./youtube");

    const result = await generateYouTubeContent(
      "This is a sample blog post about productivity and minimalism."
    );

    // The mock includes keywords section
    expect(result.description.toLowerCase()).toContain("keyword");
  });

  it("returns proper YouTubeContent structure", async () => {
    const { generateYouTubeContent } = await import("./youtube");

    const result = await generateYouTubeContent("Sample blog content here.");

    expect(result).toHaveProperty("titles");
    expect(result).toHaveProperty("description");
    expect(Array.isArray(result.titles)).toBe(true);
    expect(typeof result.description).toBe("string");
  });
});
