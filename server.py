"""Local server for PanelPrep AI with multilingual emotional Indian neural TTS."""

import asyncio
from collections import OrderedDict
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import re
import sys
import urllib.error
import urllib.request

try:
    import edge_tts
except ImportError:
    edge_tts = None

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
TTS_CACHE = OrderedDict()
MAX_CACHE_ITEMS = 120

LOCALE_VOICES = {
    "en-IN": {"female": "en-IN-NeerjaExpressiveNeural", "male": "en-IN-PrabhatNeural"},
    "hi-IN": {"female": "hi-IN-SwaraNeural", "male": "hi-IN-MadhurNeural"},
    "hi-mix": {"female": "en-IN-NeerjaExpressiveNeural", "male": "en-IN-PrabhatNeural"},
    "bn-IN": {"female": "bn-IN-TanishaaNeural", "male": "bn-IN-BashkarNeural"},
    "ta-IN": {"female": "ta-IN-PallaviNeural", "male": "ta-IN-ValluvarNeural"},
    "mr-IN": {"female": "mr-IN-AarohiNeural", "male": "mr-IN-ManoharNeural"},
    "te-IN": {"female": "te-IN-ShrutiNeural", "male": "te-IN-MohanNeural"},
}

SPEAKER_PROFILES = {
    "teacher": {"gender": "female", "base_pitch": 2, "base_rate": -2},
    "banerjee": {"gender": "male", "base_pitch": -4, "base_rate": 0},
    "iyer": {"gender": "female", "base_pitch": 5, "base_rate": 2, "en_override": "en-IN-NeerjaNeural"},
    "corporate": {"gender": "male", "base_pitch": -2, "base_rate": 6},
    "menon": {"gender": "female", "base_pitch": 3, "base_rate": 4},
    "kulkarni": {"gender": "male", "base_pitch": -8, "base_rate": 3},
    "verma": {"gender": "male", "base_pitch": -6, "base_rate": -4},
    "nair": {"gender": "male", "base_pitch": 2, "base_rate": 3},
    "rao": {"gender": "female", "base_pitch": 4, "base_rate": 3},
    "rathore": {"gender": "male", "base_pitch": -12, "base_rate": -2},
    "chatterjee": {"gender": "female", "base_pitch": -2, "base_rate": -5, "en_override": "en-IN-NeerjaNeural"},
}

EMOTION_TUNING = {
    "neutral": {"pitch": 0, "rate": 0},
    "speaking": {"pitch": 0, "rate": 0},
    "listening": {"pitch": 0, "rate": 0},
    "impressed": {"pitch": 6, "rate": 4},
    "stern": {"pitch": -7, "rate": -8},
    "skeptical": {"pitch": -4, "rate": -6},
}


def format_prosody(text, speaker_id, emotion, intensity, language):
    profile = SPEAKER_PROFILES.get(speaker_id, SPEAKER_PROFILES["teacher"])
    emo = EMOTION_TUNING.get(emotion, EMOTION_TUNING["neutral"])
    locale_map = LOCALE_VOICES.get(language, LOCALE_VOICES["en-IN"])

    voice = locale_map[profile["gender"]]
    if language in ("en-IN", "hi-mix") and "en_override" in profile:
        voice = profile["en_override"]

    pitch_hz = profile["base_pitch"] + emo["pitch"]
    rate_pct = profile["base_rate"] + emo["rate"]
    if intensity == "pressure":
        rate_pct += 4
    elif intensity == "warmup":
        rate_pct -= 4

    pitch_str = f"{pitch_hz:+d}Hz"
    rate_str = f"{rate_pct:+d}%"

    spoken = re.sub(r"\s*—\s*", ", ... ", text.strip())
    spoken = re.sub(r"\s*–\s*", ", ", spoken)
    spoken = spoken.replace("?", "? ").replace("!", "! ").replace("।", "। ")
    return spoken, voice, rate_str, pitch_str


async def synthesize_edge_tts(text, voice, rate, pitch):
    communicate = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    chunks = []
    async for msg in communicate.stream():
        if msg.get("type") == "audio":
            chunks.append(msg["data"])
    return b"".join(chunks)


class AppHandler(SimpleHTTPRequestHandler):
    """Serve static app files plus /api/health and /api/tts multilingual neural speech."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def do_GET(self):
        if self.path == "/api/health":
            payload = json.dumps({
                "status": "ok",
                "app": "PanelPrep AI",
                "neuralTts": edge_tts is not None,
                "serverGemini": bool(os.environ.get("GEMINI_API_KEY")),
                "languages": list(LOCALE_VOICES.keys())
            }).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return
        super().do_GET()

    def do_POST(self):
        if self.path == "/api/gemini":
            self._handle_gemini_proxy()
            return

        if self.path != "/api/tts":
            self.send_error(404, "Not Found")
            return

        if edge_tts is None:
            self.send_error(503, "edge-tts not available")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(length)
            body = json.loads(raw_body.decode("utf-8"))
            text = (body.get("text") or "").strip()
            if not text:
                self.send_error(400, "Missing text")
                return

            speaker_id = body.get("speakerId") or "teacher"
            emotion = body.get("emotion") or "neutral"
            intensity = body.get("intensity") or "standard"
            language = body.get("language") or "en-IN"

            spoken, voice, rate, pitch = format_prosody(text[:950], speaker_id, emotion, intensity, language)
            cache_key = (spoken, voice, rate, pitch)

            if cache_key in TTS_CACHE:
                audio_bytes = TTS_CACHE[cache_key]
                TTS_CACHE.move_to_end(cache_key)
            else:
                audio_bytes = asyncio.run(synthesize_edge_tts(spoken, voice, rate, pitch))
                if not audio_bytes:
                    self.send_error(502, "Empty audio output")
                    return
                TTS_CACHE[cache_key] = audio_bytes
                if len(TTS_CACHE) > MAX_CACHE_ITEMS:
                    TTS_CACHE.popitem(last=False)

            self.send_response(200)
            self.send_header("Content-Type", "audio/mpeg")
            self.send_header("Content-Length", str(len(audio_bytes)))
            self.end_headers()
            self.wfile.write(audio_bytes)
        except Exception as exc:
            self.send_error(500, f"TTS error: {exc}")

    def _handle_gemini_proxy(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw_body = self.rfile.read(length)
            body = json.loads(raw_body.decode("utf-8"))
            raw_key = (body.get("apiKey") or "").strip()
            if raw_key == "__SERVER__":
                raw_key = ""
            api_key = (raw_key or os.environ.get("GEMINI_API_KEY") or "").strip()
            payload = body.get("payload")
            if not api_key:
                self.send_error(400, "Missing Gemini API key")
                return
            if not isinstance(payload, dict):
                self.send_error(400, "Missing payload")
                return

            req = urllib.request.Request(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "x-goog-api-key": api_key,
                    "Api-Revision": "2026-05-20"
                },
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=35) as resp:
                resp_bytes = resp.read()
                self.send_response(resp.status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(resp_bytes)))
                self.end_headers()
                self.wfile.write(resp_bytes)
        except urllib.error.HTTPError as exc:
            err_body = exc.read()
            self.send_response(exc.code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err_body)))
            self.end_headers()
            self.wfile.write(err_body)
        except Exception as exc:
            self.send_error(500, f"Gemini proxy error: {exc}")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    server = ThreadingHTTPServer(("127.0.0.1", port), AppHandler)
    print(f"PanelPrep AI running at http://127.0.0.1:{port} (neuralTts={edge_tts is not None})", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server.")
        server.server_close()


if __name__ == "__main__":
    main()
