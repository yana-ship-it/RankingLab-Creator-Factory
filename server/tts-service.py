#!/usr/bin/env python3
"""
Edge-TTS Service - HTTP API for text-to-speech with SRT generation
"""

import asyncio
import json
import os
import sys
import tempfile
import subprocess
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse

VOICE_MAP = {
    "ava": "en-US-AvaNeural",
    "sonia": "en-GB-SoniaNeural",
    "jenny": "en-US-JennyNeural",
}

class TTSHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path == "/synthesize":
            content_length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(content_length)
            
            try:
                data = json.loads(body)
                text = data.get("text", "")
                voice_key = data.get("voice", "ava")
                voice = VOICE_MAP.get(voice_key, VOICE_MAP["ava"])
                
                # Create temp files
                with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as audio_file:
                    audio_path = audio_file.name
                with tempfile.NamedTemporaryFile(suffix=".srt", delete=False) as srt_file:
                    srt_path = srt_file.name
                
                # Run edge-tts CLI
                result = subprocess.run([
                    "edge-tts",
                    "--text", text,
                    "--voice", voice,
                    "--write-media", audio_path,
                    "--write-subtitles", srt_path
                ], capture_output=True, text=True, timeout=120)
                
                if result.returncode != 0:
                    raise Exception(f"edge-tts failed: {result.stderr}")
                
                # Read files
                with open(audio_path, "rb") as f:
                    audio_data = f.read()
                with open(srt_path, "r") as f:
                    srt_content = f.read()
                
                # Clean up
                os.unlink(audio_path)
                os.unlink(srt_path)
                
                # Return response
                import base64
                response = {
                    "audioBase64": base64.b64encode(audio_data).decode("utf-8"),
                    "srtContent": srt_content
                }
                
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(json.dumps(response).encode("utf-8"))
                
            except Exception as e:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
    
    def do_GET(self):
        if self.path == "/health":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok"}).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()
    
    def log_message(self, format, *args):
        print(f"[TTS-Service] {args[0]}")

def main():
    port = int(os.environ.get("TTS_PORT", 3001))
    server = HTTPServer(("127.0.0.1", port), TTSHandler)
    print(f"[TTS-Service] Starting on port {port}")
    server.serve_forever()

if __name__ == "__main__":
    main()
