# Edge-TTS Research Notes

## Package: edge-tts-universal
- npm: edge-tts-universal
- Works in Node.js, browsers, Deno, Bun
- Zero dependencies for universal builds

## Key APIs
- `EdgeTTS` - Simple one-shot synthesis
- `Communicate` - Advanced streaming for real-time processing
- `SubMaker` - Generate SRT subtitles from WordBoundary events
- `createVTT` / `createSRT` - Utility functions for subtitle generation

## Usage Example
```ts
import { EdgeTTS } from 'edge-tts-universal';
import fs from 'fs/promises';

const tts = new EdgeTTS('Hello, world!', 'en-US-EmmaMultilingualNeural');
const result = await tts.synthesize();

const audioBuffer = Buffer.from(await result.audio.arrayBuffer());
await fs.writeFile('output.mp3', audioBuffer);
```

## Streaming with WordBoundary for SRT
```ts
import { Communicate } from 'edge-tts-universal';

const communicate = new Communicate('Hello, world!', {
  voice: 'en-US-EmmaMultilingualNeural',
});

const buffers: Buffer[] = [];
for await (const chunk of communicate.stream()) {
  if (chunk.type === 'audio' && chunk.data) {
    buffers.push(chunk.data);
  }
}
```

## Voice Options for Female
- en-US-AvaNeural (default)
- en-GB-SoniaNeural (Sonia)
- en-US-JennyNeural (Jenny)
