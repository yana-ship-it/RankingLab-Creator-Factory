import { nanoid } from "nanoid";

export type VoiceOption = "ava" | "sonia" | "jenny";

// Voice mapping for display purposes (Google TTS uses language codes)
const VOICE_INFO: Record<VoiceOption, { name: string; lang: string; description: string }> = {
  ava: { name: "Ava (US)", lang: "en-US", description: "American English - Natural and warm" },
  sonia: { name: "Sonia (UK)", lang: "en-GB", description: "British English - Professional and clear" },
  jenny: { name: "Jenny (US)", lang: "en-US", description: "American English - Friendly and conversational" },
};

export interface TTSResult {
  audioBuffer: Buffer;
  srtContent: string;
}

/**
 * Split text into chunks for TTS (Google TTS has ~200 char limit per request)
 */
function splitTextIntoChunks(text: string, maxLength: number = 180): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (currentChunk.length + trimmed.length + 1 <= maxLength) {
      currentChunk = currentChunk ? `${currentChunk} ${trimmed}` : trimmed;
    } else {
      if (currentChunk) {
        chunks.push(currentChunk);
      }
      // If single sentence is too long, split by words
      if (trimmed.length > maxLength) {
        const words = trimmed.split(/\s+/);
        currentChunk = "";
        for (const word of words) {
          if (currentChunk.length + word.length + 1 <= maxLength) {
            currentChunk = currentChunk ? `${currentChunk} ${word}` : word;
          } else {
            if (currentChunk) {
              chunks.push(currentChunk);
            }
            currentChunk = word;
          }
        }
      } else {
        currentChunk = trimmed;
      }
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk);
  }

  return chunks;
}

/**
 * Fetch audio for a single text chunk using Google Translate TTS
 */
async function fetchAudioChunk(text: string, lang: string): Promise<Buffer> {
  const encoded = encodeURIComponent(text);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encoded}&tl=${lang}&client=tw-ob`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`TTS request failed: ${response.status}`);
  }
  
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Generate SRT subtitles from text chunks with estimated timing
 * Average speaking rate: ~150 words per minute = 2.5 words per second
 */
function generateSRT(chunks: string[]): string {
  const WORDS_PER_SECOND = 2.5;
  let currentTime = 0;
  const srtEntries: string[] = [];

  chunks.forEach((chunk, index) => {
    const wordCount = chunk.split(/\s+/).length;
    const duration = Math.max(wordCount / WORDS_PER_SECOND, 1); // At least 1 second
    
    const startTime = formatSRTTime(currentTime);
    const endTime = formatSRTTime(currentTime + duration);
    
    srtEntries.push(`${index + 1}`);
    srtEntries.push(`${startTime} --> ${endTime}`);
    srtEntries.push(chunk);
    srtEntries.push("");
    
    currentTime += duration;
  });

  return srtEntries.join("\n");
}

/**
 * Format time in SRT format: HH:MM:SS,mmm
 */
function formatSRTTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")},${ms.toString().padStart(3, "0")}`;
}

/**
 * Convert text to speech using Google Translate TTS with SRT subtitle generation
 */
export async function synthesizeSpeech(
  text: string,
  voice: VoiceOption = "ava"
): Promise<TTSResult> {
  const voiceInfo = VOICE_INFO[voice];
  const lang = voiceInfo.lang.split("-")[0]; // Google TTS uses simple language codes
  
  // Split text into chunks
  const chunks = splitTextIntoChunks(text);
  
  // Fetch audio for each chunk
  const audioBuffers: Buffer[] = [];
  for (const chunk of chunks) {
    const buffer = await fetchAudioChunk(chunk, lang);
    audioBuffers.push(buffer);
  }
  
  // Combine audio buffers
  const combinedAudio = Buffer.concat(audioBuffers);
  
  // Generate SRT subtitles
  const srtContent = generateSRT(chunks);
  
  return {
    audioBuffer: combinedAudio,
    srtContent,
  };
}

/**
 * Get available voice options
 */
export function getVoiceOptions() {
  return Object.entries(VOICE_INFO).map(([id, info]) => ({
    id,
    name: info.name,
    description: info.description,
  }));
}
