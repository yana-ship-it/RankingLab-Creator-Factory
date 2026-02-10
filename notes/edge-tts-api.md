# Edge-TTS Universal API Reference

## Installation
```bash
npm install edge-tts-universal
```

## Simple API with Subtitles
```ts
import { UniversalEdgeTTS, createVTT, createSRT } from 'edge-tts-universal';

const tts = new UniversalEdgeTTS('Hello, world!', 'en-US-EmmaMultilingualNeural', {
  rate: '+10%',
  volume: '+0%',
  pitch: '+0Hz',
});

const result = await tts.synthesize();
console.log('Audio size:', result.audio.size, 'bytes');
console.log('Words:', result.subtitle.length);

// Generate subtitle files
const vttSubtitles = createVTT(result.subtitle);
const srtSubtitles = createSRT(result.subtitle);
```

## Streaming API with SubMaker
```ts
import { UniversalCommunicate, SubMaker } from 'edge-tts-universal';

const communicate = new UniversalCommunicate('Hello, world!', {
  voice: 'en-US-EmmaMultilingualNeural',
  rate: '+10%',
});

const subMaker = new SubMaker();

for await (const chunk of communicate.stream()) {
  if (chunk.type === 'audio') {
    console.log(`Audio chunk: ${chunk.data?.length} bytes`);
  } else if (chunk.type === 'WordBoundary') {
    subMaker.feed(chunk);
    console.log(`Word: "${chunk.text}" at ${chunk.offset}ms`);
  }
}

const srt = subMaker.getSrt();
```

## WordBoundary Interface
```ts
interface WordBoundary {
  offset: number;   // Offset in 100-nanosecond units
  duration: number; // Duration in 100-nanosecond units
  text: string;     // The spoken word
}
```

## Voice Options for Female
- en-US-AvaNeural (Ava - default)
- en-GB-SoniaNeural (Sonia)
- en-US-JennyNeural (Jenny)

## Full Voice Names
- "Microsoft Server Speech Text to Speech Voice (en-US, AvaNeural)"
- "Microsoft Server Speech Text to Speech Voice (en-GB, SoniaNeural)"
- "Microsoft Server Speech Text to Speech Voice (en-US, JennyNeural)"
