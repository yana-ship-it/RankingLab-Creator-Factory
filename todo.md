# RankingLab Female Creator Factory - TODO

## Core Features
- [x] Text input box for ~1000 word English blog posts
- [x] Edge-TTS integration with female voice (en-US-AvaNeural default)
- [x] Voice selection dropdown (Ava, Sonia, Jenny)
- [x] SRT subtitle generation with precise timestamp alignment
- [x] Gemini API integration for YouTube content suggestions
- [x] Generate 3 viral YouTube titles (depth, counter-intuitive, minimalist)
- [x] Generate video description with Timecodes placeholder and SEO keywords
- [x] Audio player for preview
- [x] Download button for MP3 audio
- [x] Download button for SRT subtitles

## UI/UX
- [x] Dan Koe minimalist black-white-gray design
- [x] Two-column layout (input left, AI suggestions right)
- [x] Clean typography and spacing
- [x] Responsive design

## Backend
- [x] tRPC endpoint for text-to-speech conversion
- [x] tRPC endpoint for YouTube metadata generation
- [x] S3 storage for generated audio files

## Bug Fixes
- [x] Fix TTS not working in production (Python not available in deployment environment)
- [x] Switch to Google Translate TTS API for production compatibility
