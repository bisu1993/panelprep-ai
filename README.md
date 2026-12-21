# PanelPrep AI — Voice-Only Spatial Interview Panel

A realistic, hands-free, voice-only interview simulator designed for tough Indian interview panels—with **3-member panels** for Teacher/Educator and Corporate tracks, and a **5-member boardroom** for IAS/IPS/State PSC.

## Key Features

- **100% Voice-Only Hands-Free Conversation** — No typing box. The interviewer speaks, your microphone opens automatically, and natural pause detection (VAD) sends your answer straight to the Panel Head.
- **Authentic Spoken Intents** — Say *"Can you repeat?"* / *"আবার বলুন"* / *"Phir se boliye"* to hear the question again, *"What do you mean?"* to clarify, or *"Pass"* / *"Skip"* / *"পাস"* to move on honestly.
- **3-Member & 5-Member Spatial Panels**
  - **Teacher & Educator Panel (3)**: `LEFT` Mr. A. Banerjee • `CENTER` Mrs. Sen (Panel Head) • `RIGHT` Dr. Kavita Iyer
  - **Corporate / Tech / Sales Panel (3)**: `LEFT` Ms. Priya Menon • `CENTER` Mr. Malhotra (Panel Head) • `RIGHT` Mr. R. Kulkarni
  - **IAS / IPS / State PSC Board (5)**: `FAR LEFT` Prof. K. Nair • `LEFT` Dr. Ananya Rao • `CENTER` Chairman Verma (Panel Head) • `RIGHT` IPS Rathore • `FAR RIGHT` Mrs. Chatterjee
- **2D Spatial Animation & Stereo Audio Panning** — Curved conference-table layout kept horizontally on both desktop and mobile, with spotlight tracking, active speaker ripple, compass indicator, and stereo Left/Center/Right audio panning (`StereoPannerNode`).
- **Real-Time AI Panel Head (Optional Gemini API)** — Connect your own Google Gemini API key in Settings for adaptive real-time follow-up questions and live audio confidence evaluation.
- **7 Indian Languages** — English (`en-IN`), Hindi (`hi-IN`), Hinglish (`hi-mix`), Bengali (`bn-IN`), Tamil (`ta-IN`), Marathi (`mr-IN`), Telugu (`te-IN`).

## Privacy, Safety & Microphone Permission

- **Explicit Microphone Consent** — The app requests browser microphone access only when you click **Allow Mic Now** or **Enter Interview Room**.
- **No Permanent Audio Storage** — Voice audio is processed only live during your active turn and is immediately discarded when you finish, mute, or end the session.
- **Client-Side API Key Only** — No API keys are included in this repository. If you connect a Google Gemini API key, it is stored solely inside your own browser's `localStorage`.
- **HTTPS / Localhost Requirement** — Browsers require either `https://` (such as GitHub Pages) or `http://127.0.0.1` / `http://localhost` to grant microphone permission.
- **If Mic Is Blocked** — Click the lock/settings icon in your browser address bar → set **Microphone** to **Allow** → click **Allow / Retry Mic**.
- **XSS Hardening** — All dynamic user/AI strings rendered into HTML are escaped via `escapeHtml()`.

## Run Locally (with Indian Neural TTS via `edge-tts`)

```bash
pip install edge-tts
python server.py 8765
```

Open `http://127.0.0.1:8765` in Chrome, Edge, or Safari.

Optional: set `GEMINI_API_KEY` in your local environment (never commit it) so the local proxy handles requests without entering a key in the browser.

## Deploy on GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / root)**.
3. Open the published `https://<username>.github.io/<repo>/` URL (HTTPS automatically supports microphone permission!).
   - On static GitHub Pages, the app automatically uses browser `speechSynthesis` for interviewer voice and direct HTTPS Gemini API calls when a user enters their own API key in Settings.

## Rebuild Single-File Mobile Bundle

```bash
python build_mobile.py
```

Generates `PanelPrep-AI-Mobile.html`.
