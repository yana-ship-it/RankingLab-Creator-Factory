import { describe, expect, it } from "vitest";
import { getVoiceOptions } from "./tts";

describe("TTS Service", () => {
  describe("getVoiceOptions", () => {
    it("returns all three voice options", () => {
      const voices = getVoiceOptions();

      expect(voices).toHaveLength(3);
      expect(voices.map((v) => v.id)).toEqual(["ava", "sonia", "jenny"]);
    });

    it("includes proper descriptions for each voice", () => {
      const voices = getVoiceOptions();

      const ava = voices.find((v) => v.id === "ava");
      expect(ava?.name).toBe("Ava (US)");
      expect(ava?.description).toContain("American English");

      const sonia = voices.find((v) => v.id === "sonia");
      expect(sonia?.name).toBe("Sonia (UK)");
      expect(sonia?.description).toContain("British English");

      const jenny = voices.find((v) => v.id === "jenny");
      expect(jenny?.name).toBe("Jenny (US)");
      expect(jenny?.description).toContain("American English");
    });

    it("has Ava as the first and default option", () => {
      const voices = getVoiceOptions();
      
      expect(voices[0].id).toBe("ava");
      expect(voices[0].description).toContain("Natural and warm");
    });
  });
});
