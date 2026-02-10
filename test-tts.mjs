import { Communicate, SubMaker } from 'edge-tts-universal';

async function test() {
  try {
    console.log('Testing Edge-TTS...');
    const communicate = new Communicate('Hello world', { voice: 'en-US-AvaNeural' });
    const subMaker = new SubMaker();
    const audioChunks = [];
    
    for await (const chunk of communicate.stream()) {
      console.log('Chunk type:', chunk.type);
      if (chunk.type === 'audio' && chunk.data) {
        audioChunks.push(Buffer.from(chunk.data));
      } else if (chunk.type === 'WordBoundary') {
        subMaker.feed(chunk);
      }
    }
    
    console.log('Audio chunks:', audioChunks.length);
    console.log('Audio size:', Buffer.concat(audioChunks).length);
    console.log('SRT:', subMaker.getSrt().substring(0, 200));
    console.log('SUCCESS');
  } catch (err) {
    console.error('ERROR:', err);
  }
}

test();
