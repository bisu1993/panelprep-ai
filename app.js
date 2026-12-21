import { ROLE_TRACKS } from "./data/roles.js";
import { LANGUAGE_OPTIONS, QUESTION_I18N } from "./data/i18n.js";
import { renderInterviewerFaceSvg } from "./engine/faces.js";
import {
  INTENSITY_MULTIPLIERS,
  buildLocalIntentResponse,
  checkLiveReactionWithGemini,
  computeWpm,
  detectConversationalIntent,
  detectFillers,
  evaluateTurnLocally,
  evaluateWithOptionalGemini,
  generateOpeningQuestionWithGemini,
  testGeminiApiKey
} from "./engine/scorer.js";

const STORAGE_HISTORY_KEY = "panelprep_history_v1";
const STORAGE_SETTINGS_KEY = "panelprep_settings_v1";
const STORAGE_SEEN_KEY = "panelprep_seen_v1";
const MAX_QUESTIONS_PER_INTERVIEW = 15;
const PASS_RIGHT_ANSWERS = 11;

const state = {
  selectedRoleId: ROLE_TRACKS[0].id,
  intensity: "standard",
  candidateName: "",
  languageMode: "en-IN",
  focusNote: "",
  voiceOutEnabled: true,
  panelEmotion: "neutral",
  isSpeaking: false,
  currentAudio: null,
  ttsAudioCtx: null,
  speechSeq: 0,
  serverGemini: false,
  settings: loadSettings(),
  session: null,
  turnPhase: "idle", // "idle" | "interviewer_speaking" | "listening" | "evaluating" | "paused"
  micMuted: false,
  liveTranscript: "",
  fixTranscript: "",
  submitting: false,
  questionRepeatMap: {},
  nudgeGivenForQ: false,
  recording: {
    active: false,
    target: "main", // "main" | "fix"
    stream: null,
    audioCtx: null,
    analyser: null,
    mediaRecorder: null,
    audioChunks: [],
    audioBlob: null,
    livePulseTimer: null,
    lastPulseWordCount: 0,
    rafId: null,
    recognition: null,
    startTime: 0,
    speechFrames: 0,
    hasSpoken: false,
    lastSpeechAt: 0,
    rmsSamples: [],
    mumbleFrames: 0,
    silenceStreak: 0,
    longSilenceCount: 0,
    usedMic: false,
    simOverride: null
  },
  qTimerInterval: null,
  qElapsedSec: 0
};

// DOM Refs
const views = {
  setup: document.getElementById("viewSetup"),
  interview: document.getElementById("viewInterview"),
  report: document.getElementById("viewReport"),
  history: document.getElementById("viewHistory"),
  founder: document.getElementById("viewFounder")
};

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_SETTINGS_KEY)) || { geminiKey: "", speechLocale: "en-IN" };
  } catch {
    return { geminiKey: "", speechLocale: "en-IN" };
  }
}

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(list.slice(0, 25)));
  updateHistoryChip();
}

function getActiveGeminiKey() {
  if (state.settings.geminiKey) return state.settings.geminiKey;
  if (state.serverGemini) return "__SERVER__";
  return "";
}

function updateGeminiStatusPill() {
  const pill = document.getElementById("geminiStatusBtn");
  if (!pill) return;
  const connected = Boolean(getActiveGeminiKey());
  pill.classList.toggle("connected", connected);
  pill.textContent = connected ? "✨ Gemini AI: Active" : "🔑 Connect Gemini AI";
}

function updateConfidenceBadge(verdictText, isConfident = null, isAi = false) {
  const badge = document.getElementById("aiConfidenceBadge");
  if (!badge) return;
  badge.classList.remove("confident", "hesitant");
  if (isConfident === true) badge.classList.add("confident");
  if (isConfident === false) badge.classList.add("hesitant");
  const prefix = isAi ? "🤖 AI Judge" : "Confidence";
  badge.textContent = `${prefix}: ${verdictText}`;
}

function isLocalBackendHost() {
  if (!window.location.protocol.startsWith("http")) return false;
  const host = window.location.hostname || "";
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showMicPermissionBanner(show, title = "", text = "") {
  const banner = document.getElementById("micPermBanner");
  if (!banner) return;
  banner.classList.toggle("hidden", !show);
  if (show) {
    if (title) document.getElementById("micPermBannerTitle").textContent = title;
    if (text) document.getElementById("micPermBannerText").textContent = text;
  }
}

async function refreshMicPermissionStatus() {
  const pill = document.getElementById("setupMicPermPill");
  const btn = document.getElementById("setupAllowMicBtn");
  if (!pill) return;
  pill.classList.remove("granted", "denied");

  if (!window.isSecureContext) {
    pill.classList.add("denied");
    pill.textContent = "⚠ Needs HTTPS / localhost";
    if (btn) btn.textContent = "Needs HTTPS";
    return;
  }
  if (!navigator.permissions || !navigator.permissions.query) {
    pill.textContent = "🎙 Will Ask on Start";
    return;
  }
  try {
    const status = await navigator.permissions.query({ name: "microphone" });
    const apply = (stateName) => {
      pill.classList.remove("granted", "denied");
      if (stateName === "granted") {
        pill.classList.add("granted");
        pill.textContent = "✅ Mic Permitted";
        if (btn) btn.textContent = "✅ Mic Ready";
      } else if (stateName === "denied") {
        pill.classList.add("denied");
        pill.textContent = "⚠ Mic Blocked — Allow in Site Settings";
        if (btn) btn.textContent = "Retry Allow Mic";
      } else {
        pill.textContent = "🎙 Will Ask on Start";
        if (btn) btn.textContent = "🎙 Allow Mic Now";
      }
    };
    apply(status.state);
    status.onchange = () => apply(status.state);
  } catch {
    pill.textContent = "🎙 Will Ask on Start";
  }
}

async function checkServerCapabilities() {
  if (!isLocalBackendHost()) return;
  try {
    const res = await fetch("/api/health");
    if (res.ok) {
      const data = await res.json();
      state.serverGemini = Boolean(data.serverGemini);
      updateGeminiStatusPill();
    }
  } catch {}
}

function updateHistoryChip() {
  document.getElementById("historyCountChip").textContent = String(loadHistory().length);
}

function loadSeenMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_SEEN_KEY)) || {};
  } catch {
    return {};
  }
}

function saveSeenMap(map) {
  localStorage.setItem(STORAGE_SEEN_KEY, JSON.stringify(map));
}

function getCandidateId() {
  return document.getElementById("candidateNameInput")?.value.trim() || "GUEST-01";
}

function getCandidateKey(id = getCandidateId()) {
  return id.toLowerCase().replace(/\s+/g, "-");
}

function getSeenIds(candidateKey, roleId) {
  const map = loadSeenMap();
  return new Set(map?.[candidateKey]?.[roleId] || []);
}

function markQuestionSeen(candidateKey, roleId, qId) {
  const map = loadSeenMap();
  if (!map[candidateKey]) map[candidateKey] = {};
  const list = map[candidateKey][roleId] || [];
  if (!list.includes(qId)) {
    list.push(qId);
    map[candidateKey][roleId] = list;
    saveSeenMap(map);
  }
}

function resetSeenForCandidate(candidateKey, roleId) {
  const map = loadSeenMap();
  if (map[candidateKey]) {
    delete map[candidateKey][roleId];
    saveSeenMap(map);
  }
}

function getUnseenQuestions(role, candidateKey = getCandidateKey()) {
  const seen = getSeenIds(candidateKey, role.id);
  return role.questions.filter((q) => !seen.has(q.id));
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function switchView(viewKey) {
  if (viewKey !== "interview") {
    stopVoiceOut();
    if (state.recording.active && state.recording.target === "main") stopListeningTurn({ keepStream: false });
    releaseWarmMic();
  }
  Object.entries(views).forEach(([k, el]) => {
    el.classList.toggle("active", k === viewKey);
  });
  document.querySelectorAll(".top-actions .pill-btn[data-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewKey);
  });
  if (viewKey === "setup") updateSelectedSummary();
  if (viewKey === "history") renderHistory();
  if (viewKey === "founder") updateRevenueCalc();
}

function getSelectedRole() {
  return ROLE_TRACKS.find((r) => r.id === state.selectedRoleId) || ROLE_TRACKS[0];
}

function getLangMeta(code = state.languageMode) {
  return LANGUAGE_OPTIONS.find((l) => l.code === code) || LANGUAGE_OPTIONS[0];
}

function getLocalizedQuestion(q, lang = state.languageMode) {
  const pack = QUESTION_I18N[lang]?.[q.id];
  if (!pack) return q;
  return {
    ...q,
    prompt: pack.prompt || q.prompt,
    cue: pack.cue || q.cue,
    idealFramework: pack.idealFramework || q.idealFramework,
    followUpOnWeak: pack.followUpOnWeak || q.followUpOnWeak,
    sims: pack.sims || q.sims
  };
}

// Render Setup Role Cards
function renderRoleGrid() {
  const grid = document.getElementById("roleGrid");
  grid.innerHTML = "";
  ROLE_TRACKS.forEach((role) => {
    const card = document.createElement("article");
    card.className = `role-card ${role.id === state.selectedRoleId ? "selected" : ""}`;
    card.innerHTML = `
      <div class="role-top">
        <span class="role-icon">${role.icon}</span>
        <span class="role-tag">${role.tag}</span>
      </div>
      <h3>${role.name}</h3>
      <div class="role-persona">Interviewer: ${role.interviewerName}</div>
      <p class="role-desc">${role.description}</p>
      <ul class="role-rules">
        ${role.rules.map((r) => `<li>${r}</li>`).join("")}
      </ul>
    `;
    card.addEventListener("click", () => {
      state.selectedRoleId = role.id;
      renderRoleGrid();
      updateSelectedSummary();
    });
    grid.appendChild(card);
  });
}

function updateSelectedSummary() {
  const role = getSelectedRole();
  const intensityLabel = state.intensity.charAt(0).toUpperCase() + state.intensity.slice(1);
  const candidateId = getCandidateId();
  const candidateKey = getCandidateKey(candidateId);
  const unseenCount = getUnseenQuestions(role, candidateKey).length;
  const sessionSize = Math.min(MAX_QUESTIONS_PER_INTERVIEW, unseenCount);

  const resetBtn = document.getElementById("resetSeenIdBtn");
  if (resetBtn) {
    resetBtn.classList.toggle("hidden", unseenCount === role.questions.length);
  }

  const startBtn = document.getElementById("startInterviewBtn");
  const safeId = escapeHtml(candidateId);
  const safeRole = escapeHtml(role.name);
  if (unseenCount === 0) {
    document.getElementById("selectedSummary").innerHTML =
      `<span style="color:#fca5a5;">ID <strong>${safeId}</strong> already completed all ${role.questions.length} unique questions for <strong>${safeRole}</strong>. Use <strong>Reset ID Questions</strong> or switch ID.</span>`;
    if (startBtn) startBtn.textContent = "All Questions Completed for ID";
  } else {
    document.getElementById("selectedSummary").innerHTML =
      `Selected: <strong>${safeRole}</strong> • ID: <strong>${safeId}</strong> • Fresh Bank: <strong>${unseenCount}/${role.questions.length}</strong> • Session: <strong>${sessionSize} Qs</strong> (${PASS_RIGHT_ANSWERS} right to pass, ${escapeHtml(intensityLabel)})`;
    if (startBtn) startBtn.textContent = "Enter Interview Room →";
  }
}

function getActiveSpeaker(role, q) {
  if (role.isBoardPanel && Array.isArray(role.panelMembers)) {
    const found = role.panelMembers.find((m) => m.id === q?.memberId);
    if (found) return found;
    // Default to center panel head (middle index)
    return role.panelMembers[Math.floor(role.panelMembers.length / 2)] || role.panelMembers[0];
  }
  return {
    id: role.id,
    name: role.interviewerName,
    role: role.interviewerTitle,
    seatLabel: "CENTER",
    pan: 0,
    voicePitch: 1.0,
    faceProfile: role.faceProfile
  };
}

function assignPanelSeats(role, questions) {
  if (!role.isBoardPanel || !Array.isArray(role.panelMembers) || role.panelMembers.length === 0) {
    return questions;
  }
  const members = role.panelMembers;
  const centerIdx = Math.floor(members.length / 2);
  return questions.map((q, idx) => {
    if (q.memberId && members.some((m) => m.id === q.memberId)) return q;
    // Open with the Panel Head (CENTER), then naturally rotate Left / Right / Center
    const picked = idx === 0
      ? members[centerIdx]
      : members[(idx + (idx % 2 === 1 ? 0 : 1)) % members.length];
    return { ...q, memberId: picked.id };
  });
}

const EMOTION_LABELS = {
  neutral: "Observing calmly",
  speaking: "Speaking to you...",
  listening: "Listening closely",
  skeptical: "Skeptical — project clearer!",
  impressed: "Impressed with composure",
  stern: "Stern pushback!"
};

function setPanelEmotion(emotion) {
  if (state.panelEmotion === emotion) return;
  state.panelEmotion = emotion;
  renderPanelFacesStage();
}

function renderPanelFacesStage() {
  const container = document.getElementById("panelFacesStage");
  if (!container || !state.session) return;
  const role = getSelectedRole();
  const q = state.session.questions[state.session.qIndex] || role.questions[0];
  const activeSpeaker = getActiveSpeaker(role, q);
  const emotion = state.panelEmotion || "neutral";

  if (role.isBoardPanel && Array.isArray(role.panelMembers)) {
    const members = role.panelMembers;
    const count = members.length;
    const activeIdx = Math.max(0, members.findIndex((m) => m.id === activeSpeaker.id));
    const spotlightPct = ((activeIdx + 0.5) / count) * 100;
    const seatLabel = activeSpeaker.seatLabel || (activeIdx < Math.floor(count / 2) ? "LEFT" : activeIdx > Math.floor(count / 2) ? "RIGHT" : "CENTER");
    const dirArrow = activeIdx < Math.floor(count / 2) ? "◀ " : activeIdx > Math.floor(count / 2) ? " ▶" : "● ";
    const dirText = activeIdx < Math.floor(count / 2)
      ? `${dirArrow}${seatLabel}: ${activeSpeaker.name}`
      : activeIdx > Math.floor(count / 2)
      ? `${activeSpeaker.name} :${seatLabel}${dirArrow}`
      : `${dirArrow}${seatLabel} (PANEL HEAD): ${activeSpeaker.name}`;

    const compassDots = members
      .map((m, idx) => {
        const isOn = idx === activeIdx;
        const shortLabel = m.seatLabel || (idx === Math.floor(count / 2) ? "CENTER" : idx < Math.floor(count / 2) ? "LEFT" : "RIGHT");
        return `<span class="compass-dot ${isOn ? "active" : ""}">${isOn ? (idx < Math.floor(count / 2) ? "◀ " : idx > Math.floor(count / 2) ? " ▶" : "● ") : ""}${shortLabel}</span>`;
      })
      .join("");

    const cardsHtml = members
      .map((member, idx) => {
        const isAsking = idx === activeIdx;
        const dist = idx - activeIdx;
        const centerDist = Math.abs(idx - Math.floor(count / 2));
        // Curve seating into a 2D semi-circular table arc (outer seats subtly forward/lower)
        const arcOffsetY = centerDist * (count === 5 ? 6 : 8);
        const turnClass = isAsking
          ? "is-speaking-seat"
          : dist < 0
          ? "glance-right"
          : "glance-left";

        let seatEmotion = "neutral";
        if (isAsking) {
          seatEmotion = emotion;
        } else if (emotion === "stern" || emotion === "skeptical") {
          seatEmotion = idx % 2 === 0 ? "skeptical" : "stern";
        } else if (emotion === "impressed") {
          seatEmotion = idx % 2 === 0 ? "impressed" : "listening";
        } else if (emotion === "listening") {
          seatEmotion = "listening";
        }

        const toneClass =
          seatEmotion === "impressed" ? "tone-impressed" :
          seatEmotion === "stern" ? "tone-stern" :
          seatEmotion === "skeptical" ? "tone-skeptical" : "";

        const badgeText = isAsking
          ? (state.isSpeaking || emotion === "speaking" ? "SPEAKING" : emotion === "stern" ? "PUSHBACK" : emotion === "impressed" ? "IMPRESSED" : "ASKING")
          : (seatEmotion === "skeptical" ? "DOUBTFUL" : seatEmotion === "stern" ? "SERIOUS" : seatEmotion === "impressed" ? "NODDING" : "WATCHING");

        const badgeClass = isAsking
          ? (state.isSpeaking || emotion === "speaking" ? "speaking" : seatEmotion)
          : seatEmotion;

        const isCenterHead = idx === Math.floor(count / 2);
        const faceState = isAsking && state.isSpeaking && (seatEmotion === "neutral" || seatEmotion === "listening") ? "speaking" : seatEmotion;

        return `
          <div class="face-portrait-card seat-card ${isAsking ? "active-speaker" : "inactive-speaker"} ${isCenterHead ? "panel-head-seat" : ""} ${turnClass} ${toneClass} ${isAsking && state.isSpeaking ? "voice-radiating" : ""}" style="--arc-y:${arcOffsetY}px;">
            ${isAsking && state.isSpeaking ? `<span class="sound-ripple r1"></span><span class="sound-ripple r2"></span>` : ""}
            <span class="seat-pos-tag ${isAsking ? "active" : ""}">${member.seatLabel || (isCenterHead ? "CENTER" : idx < Math.floor(count / 2) ? "LEFT" : "RIGHT")}</span>
            ${renderInterviewerFaceSvg(member.faceProfile, faceState)}
            <div class="seat-name" title="${member.name}">${member.name}</div>
            <div class="seat-role">${member.role.split("•")[0].trim()}</div>
            <span class="seat-badge ${badgeClass}">${badgeText}</span>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="board-banner">
        <span><strong>${count}-Member Panel</strong> • <strong class="dir-highlight">${dirText}</strong></span>
        <span class="emotion-pill ${emotion}">${EMOTION_LABELS[emotion] || "Observing"}</span>
      </div>
      <div class="spatial-compass count-${count}">${compassDots}</div>
      <div class="boardroom-arc-stage">
        <div class="spotlight-beam" style="left:${spotlightPct}%;"></div>
        <div class="boardroom-grid count-${count}">${cardsHtml}</div>
        <div class="conference-table-2d">
          <div class="table-pointer" style="left:${spotlightPct}%;">▲ ${seatLabel}</div>
          <div class="table-edge-glow"></div>
          <span class="table-you-tag">YOU (CANDIDATE)</span>
        </div>
      </div>
    `;
    return;
  }

  // Single expressive AI interviewer (Teacher / Corporate)
  const toneClass =
    emotion === "impressed" ? "tone-impressed" :
    emotion === "stern" ? "tone-stern" :
    emotion === "skeptical" ? "tone-skeptical" : "";

  container.innerHTML = `
    <div class="single-face-stage">
      <div class="face-portrait-card large active-speaker ${toneClass}">
        ${renderInterviewerFaceSvg(activeSpeaker.faceProfile, state.isSpeaking && emotion === "neutral" ? "speaking" : emotion)}
      </div>
      <div class="single-face-meta">
        <span class="emotion-pill ${emotion}">${EMOTION_LABELS[emotion] || "Observing"}</span>
        <div style="font-weight:700;font-size:1.02rem;">${activeSpeaker.name}</div>
        <div style="font-size:0.84rem;color:#94a3b8;margin-top:2px;">${activeSpeaker.role}</div>
        <div style="font-size:0.82rem;color:#cbd5e1;margin-top:8px;">
          ${emotion === "skeptical"
            ? "Your volume or energy dropped—project clearly so the panel trusts your answer."
            : emotion === "stern"
            ? "The interviewer caught a weak/red-flag claim. Recover on the next turn!"
            : emotion === "impressed"
            ? "Strong delivery and accuracy—the interviewer is visibly nodding."
            : "Maintain steady pace (110–160 WPM) and avoid filler words."}
        </div>
      </div>
    </div>
  `;
}

function stopVoiceOut() {
  state.speechSeq += 1;
  if (state.currentAudio) {
    try {
      state.currentAudio.pause();
      state.currentAudio.currentTime = 0;
    } catch {}
    state.currentAudio = null;
  }
  if ("speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
  if (state.isSpeaking) {
    state.isSpeaking = false;
    renderPanelFacesStage();
  }
}

async function speakText(text, { speakerId = "teacher", pitch = 1.0, emotion = "neutral", pan = 0 } = {}) {
  if (!state.voiceOutEnabled || !text) return;
  stopVoiceOut();
  const seq = state.speechSeq;

  const finishSpeaking = () => {
    if (seq === state.speechSeq && state.isSpeaking) {
      state.isSpeaking = false;
      renderPanelFacesStage();
    }
  };

  // Prefer Neural TTS (/api/tts) with stereo Left/Center/Right spatial panning!
  const langMeta = getLangMeta(state.languageMode);
  const effectiveTtsLang =
    ["ta-IN", "mr-IN", "te-IN"].includes(langMeta.ttsLang) && !/[^\u0000-\u007F]/.test(text)
      ? "en-IN"
      : langMeta.ttsLang;
  if (isLocalBackendHost()) {
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          speakerId,
          emotion,
          intensity: state.intensity,
          language: effectiveTtsLang
        })
      });
      if (seq !== state.speechSeq || !state.voiceOutEnabled) return;
      if (res.ok) {
        const blob = await res.blob();
        if (seq !== state.speechSeq || !state.voiceOutEnabled) return;
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);
        state.currentAudio = audio;

        // Route through Web Audio StereoPannerNode for authentic Left / Center / Right voice direction
        let spatialCtx = null;
        if (typeof pan === "number" && Math.abs(pan) > 0.05) {
          try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!state.ttsAudioCtx || state.ttsAudioCtx.state === "closed") {
              state.ttsAudioCtx = new AudioCtx();
            }
            spatialCtx = state.ttsAudioCtx;
            if (spatialCtx.state === "suspended") await spatialCtx.resume();
            if (typeof spatialCtx.createStereoPanner === "function") {
              const source = spatialCtx.createMediaElementSource(audio);
              const panner = spatialCtx.createStereoPanner();
              panner.pan.value = Math.max(-0.9, Math.min(0.9, pan));
              source.connect(panner).connect(spatialCtx.destination);
            }
          } catch {
            // Safely continue with regular centered audio playback
          }
        }

        state.isSpeaking = true;
        renderPanelFacesStage();

        await new Promise((resolve) => {
          const cleanup = () => {
            URL.revokeObjectURL(audioUrl);
            if (state.currentAudio === audio) state.currentAudio = null;
            finishSpeaking();
            resolve();
          };
          audio.onended = cleanup;
          audio.onerror = cleanup;
          audio.play().catch(cleanup);
        });
        return;
      }
    } catch {
      // Fall back cleanly to browser SpeechSynthesis below
    }
  }

  // Fallback for offline / mobile file:// HTML
  if (!("speechSynthesis" in window) || seq !== state.speechSeq) return;
  try {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = langMeta.ttsLang || state.settings.speechLocale || "en-IN";
    utter.rate = emotion === "stern" ? 0.9 : state.intensity === "pressure" ? 1.07 : 0.98;
    utter.pitch = emotion === "stern" ? Math.max(0.7, pitch - 0.12) : emotion === "impressed" ? pitch + 0.08 : pitch;
    state.isSpeaking = true;
    renderPanelFacesStage();

    await new Promise((resolve) => {
      const done = () => {
        finishSpeaking();
        resolve();
      };
      utter.onend = done;
      utter.onerror = done;
      window.speechSynthesis.speak(utter);
      setTimeout(done, 5500);
    });
  } catch {
    finishSpeaking();
  }
}

function getNaturalSpokenLeadIn(speakerName, qIndex, lastTurn, language = "en-IN") {
  if (qIndex === 0) {
    if (language === "bn-IN") return `নমস্কার, বসুন। আমি ${speakerName}। চলুন, স্বাভাবিকভাবে শুরু করা যাক। `;
    if (language === "hi-IN") return `नमस्ते, कृपया बैठिए। मैं ${speakerName} हूँ। चलिए आराम से शुरुआत करते हैं। `;
    if (language === "hi-mix") return `Hello, welcome. Take a seat. Main ${speakerName} hoon — chaliye comfortably start karte hain. `;
    return `Good to meet you, please take a seat. I'm ${speakerName}. Let's begin. `;
  }
  const tone = lastTurn?.reactionTone || "neutral";
  if (language === "bn-IN") {
    return tone === "positive"
      ? "বেশ, এবার পরের বিষয়ে যাওয়া যাক। "
      : tone === "negative"
      ? "ঠিক আছে, এটা নিয়ে একটু ভাববেন। পরের প্রশ্নটা বলি— "
      : "ধন্যবাদ। এবার পরের প্রশ্ন— ";
  }
  if (language === "hi-IN") {
    return tone === "positive"
      ? "अच्छा, चलिए अब अगले पहलू पर चलते हैं। "
      : tone === "negative"
      ? "ठीक है, आगे बढ़ते हैं। अब मेरा अगला सवाल है— "
      : "धन्यवाद। चलिए अगला सवाल लेते हैं— ";
  }
  if (language === "hi-mix") {
    return tone === "positive"
      ? "Alright, good. Chaliye next cheez dekhte hain. "
      : tone === "negative"
      ? "Theek hai, keep that in mind. Next question— "
      : "Okay, thanks. Moving on— ";
  }
  return tone === "positive"
    ? "Alright, fair enough. Let's move to the next scenario. "
    : tone === "negative"
    ? "Okay, let's leave that there for now. Let me ask you this— "
    : "Thank you. Moving on— ";
}

function setCallPhase(phase, hintText = "") {
  state.turnPhase = phase;
  const pill = document.getElementById("callPhasePill");
  const hint = document.getElementById("callPhaseHint");
  const dot = document.getElementById("micDot");
  const toggleBtn = document.getElementById("toggleMicBtn");
  const doneBtn = document.getElementById("doneSpeakingBtn");
  const repeatBtn = document.getElementById("repeatQuestionBtn");
  const passBtn = document.getElementById("passQuestionBtn");

  if (pill) {
    pill.className = "phase-pill";
    if (phase === "interviewer_speaking") {
      pill.classList.add("speaking");
      pill.textContent = "🔊 INTERVIEWER SPEAKING";
    } else if (phase === "listening") {
      pill.classList.add("listening");
      pill.textContent = "🎙 YOUR TURN — SPEAK";
    } else if (phase === "evaluating") {
      pill.classList.add("evaluating");
      pill.textContent = "🧠 PANEL HEAD DECIDING";
    } else if (phase === "paused") {
      pill.classList.add("paused");
      pill.textContent = "⏸ MIC PAUSED / NEEDED";
    } else {
      pill.textContent = "CONNECTING ROOM";
    }
  }
  if (hint && hintText) hint.textContent = hintText;
  if (dot) dot.classList.toggle("live", phase === "listening");
  if (toggleBtn) {
    toggleBtn.classList.toggle("recording", phase === "listening" && !state.micMuted);
    toggleBtn.textContent = state.micMuted ? "🎙 Resume Mic" : phase === "paused" ? "🎙 Allow / Start Mic" : "🔇 Mute Mic";
  }
  const busy = phase === "evaluating";
  if (doneBtn) doneBtn.disabled = phase !== "listening";
  if (repeatBtn) repeatBtn.disabled = busy;
  if (passBtn) passBtn.disabled = busy;
}

function setLiveCaption(text, isMuted = false) {
  const el = document.getElementById("liveTranscriptText");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("muted", isMuted);
}

function setFixCaption(text, isMuted = false) {
  const el = document.getElementById("fixRetryCaption");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("muted", isMuted);
}

function setSilenceProgress(pct) {
  const bar = document.getElementById("silenceProgressBar");
  if (bar) bar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
}

async function ensureWarmMic() {
  if (!window.isSecureContext) {
    showMicPermissionBanner(
      true,
      "🔒 Secure Context Required (HTTPS / localhost)",
      "Browsers block microphone access on insecure HTTP or file:// pages. Open via HTTPS (GitHub Pages) or http://127.0.0.1:8765."
    );
    return { ok: false, reason: "Mic blocked on insecure URL — open via HTTPS or http://127.0.0.1:8765" };
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showMicPermissionBanner(
      true,
      "🎙 Browser Microphone Unavailable",
      "This browser does not support live microphone access. Please open in Chrome, Edge, or Safari."
    );
    return { ok: false, reason: "This browser has no microphone API — use Chrome, Edge, or Safari." };
  }
  if (state.recording.stream && state.recording.stream.active && state.recording.audioCtx) {
    if (state.recording.audioCtx.state === "suspended") {
      try { await state.recording.audioCtx.resume(); } catch {}
    }
    showMicPermissionBanner(false);
    return { ok: true };
  }
  showMicPermissionBanner(
    true,
    "🎙 Please Allow Microphone Access",
    "Click 'Allow' in your browser's permission prompt to begin your live voice interview. Audio is processed only while active and is never permanently saved."
  );
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
    });
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioCtx();
    if (audioCtx.state === "suspended") await audioCtx.resume();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    state.recording.stream = stream;
    state.recording.audioCtx = audioCtx;
    state.recording.analyser = analyser;
    showMicPermissionBanner(false);
    refreshMicPermissionStatus();
    return { ok: true };
  } catch (err) {
    refreshMicPermissionStatus();
    const denied = err?.name === "NotAllowedError";
    const reason = denied
      ? "Microphone permission was blocked — tap the lock/settings icon in your address bar → Microphone → Allow, then click Retry."
      : err?.name === "NotFoundError"
      ? "No microphone detected — connect a mic or headset and click Retry."
      : `Mic unavailable (${err?.message || "error"}) — check browser audio settings and click Retry.`;
    showMicPermissionBanner(
      true,
      "🎙 Microphone Permission Needed",
      denied
        ? "Mic was blocked. On Android Chrome: tap lock/tune icon → Permissions → Microphone → Allow. On iPhone Safari: tap AA → Website Settings → Microphone → Allow. Then tap Retry."
        : reason
    );
    return { ok: false, reason };
  }
}

function releaseWarmMic() {
  cancelAnimationFrame(state.recording.rafId);
  clearInterval(state.recording.livePulseTimer);
  if (state.recording.recognition) {
    state.recording.recognition.onend = null;
    try { state.recording.recognition.stop(); } catch {}
    state.recording.recognition = null;
  }
  if (state.recording.mediaRecorder && state.recording.mediaRecorder.state !== "inactive") {
    try { state.recording.mediaRecorder.stop(); } catch {}
    state.recording.mediaRecorder = null;
  }
  if (state.recording.stream) {
    state.recording.stream.getTracks().forEach((t) => t.stop());
    state.recording.stream = null;
  }
  if (state.recording.audioCtx) {
    try { state.recording.audioCtx.close(); } catch {}
    state.recording.audioCtx = null;
  }
  state.recording.analyser = null;
  state.recording.active = false;
}

// Start Interview (Voice-Only Live Room)
async function startInterview() {
  const role = getSelectedRole();
  const candidateId = getCandidateId();
  const candidateKey = getCandidateKey(candidateId);
  const unseen = getUnseenQuestions(role, candidateKey);

  if (unseen.length === 0) {
    updateSelectedSummary();
    return;
  }

  const sessionQuestions = assignPanelSeats(role, shuffleArray(unseen).slice(0, MAX_QUESTIONS_PER_INTERVIEW));
  state.candidateName = candidateId;
  state.languageMode = document.getElementById("languageSelect").value;
  state.focusNote = document.getElementById("candidateFocusInput").value.trim();
  state.micMuted = false;
  state.questionRepeatMap = {};
  state.nudgeGivenForQ = false;
  state.liveTranscript = "";
  state.submitting = false;

  state.session = {
    id: `sess_${Date.now()}`,
    candidateId,
    candidateKey,
    roleId: role.id,
    roleName: role.name,
    interviewerName: role.interviewerName,
    intensity: state.intensity,
    questions: sessionQuestions,
    qIndex: 0,
    rightCount: 0,
    passCount: 0,
    totalScore: 50,
    subScores: { conf: 50, acc: 50, comp: 50 },
    turns: [],
    startedAt: new Date().toISOString(),
    fixedWeakTurn: false,
    fixedRightTurn: false
  };

  document.getElementById("interviewerAvatar").textContent = role.avatar;
  document.getElementById("interviewerName").textContent = role.interviewerName;
  document.getElementById("interviewerTitle").textContent = role.interviewerTitle;
  document.getElementById("turnFeed").innerHTML = "";
  const geminiKey = getActiveGeminiKey();
  document.getElementById("scoreEventLog").innerHTML =
    `<li class="event-item neutral">${role.interviewerName} opened the LIVE voice-only ${sessionQuestions.length}-question ${geminiKey ? "AI adaptive " : ""}panel for ID ${candidateId} (Pass mark: ${PASS_RIGHT_ANSWERS} right).</li>`;
  document.getElementById("reactionToast").classList.add("hidden");
  document.getElementById("liveDeltaPill").classList.add("hidden");
  document.getElementById("roomLanguageSelect").value = state.languageMode;
  updateConfidenceBadge("Listening soon...", null, Boolean(geminiKey));

  updateScoreUI(0);
  switchView("interview");
  setCallPhase("evaluating", "Joining interview room & requesting microphone access...");
  setLiveCaption("Connecting voice room...", true);

  // Unlock audio playback on mobile Safari/Chrome right inside the user tap gesture
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      if (!state.ttsAudioCtx || state.ttsAudioCtx.state === "closed") {
        state.ttsAudioCtx = new AudioCtx();
      }
      if (state.ttsAudioCtx.state === "suspended") state.ttsAudioCtx.resume().catch(() => {});
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }
  } catch {}

  // Request mic once right on the user's click so all turns are hands-free!
  const micPromise = ensureWarmMic();

  if (geminiKey) {
    const firstSpeaker = getActiveSpeaker(role, sessionQuestions[0]);
    document.getElementById("questionTypeChip").textContent = "LIVE AI PREPARING";
    document.getElementById("questionTypeChip").classList.add("live-ai");
    document.getElementById("questionText").textContent = `${firstSpeaker.name} is joining the room and preparing your opening question...`;
    document.getElementById("interviewerCue").textContent = "Hands-free live voice interview — no typing needed.";
    const [liveOpening, micStatus] = await Promise.all([
      generateOpeningQuestionWithGemini({
        apiKey: geminiKey,
        role,
        speakerName: firstSpeaker.name,
        focusNote: state.focusNote,
        intensity: state.intensity,
        language: state.languageMode,
        candidateId
      }),
      micPromise
    ]);
    if (!micStatus.ok) {
      document.getElementById("micStatusLabel").textContent = micStatus.reason;
    }
    if (liveOpening && state.session && views.interview.classList.contains("active")) {
      state.session.questions[0] = {
        ...liveOpening,
        memberId: sessionQuestions[0]?.memberId
      };
    }
  } else {
    const micStatus = await micPromise;
    if (!micStatus.ok) {
      document.getElementById("micStatusLabel").textContent = micStatus.reason;
    }
  }

  if (state.session && views.interview.classList.contains("active")) {
    await loadActiveQuestion();
  }
}

async function loadActiveQuestion({ customSpokenText = null, skipLeadIn = false } = {}) {
  if (!state.session || !views.interview.classList.contains("active")) return;
  const role = getSelectedRole();
  const s = state.session;
  const rawQ = s.questions[s.qIndex];
  const q = rawQ.isLiveGenerated ? rawQ : getLocalizedQuestion(rawQ);
  const activeSpeaker = getActiveSpeaker(role, rawQ);

  // Stop listening while interviewer speaks so we never record our own TTS
  if (state.recording.active && state.recording.target === "main") {
    await stopListeningTurn({ keepStream: true });
  }

  // Mark seen immediately for static bank questions so the same ID never repeats
  if (!rawQ.isLiveGenerated) {
    markQuestionSeen(s.candidateKey, role.id, rawQ.id);
  }

  document.getElementById("interviewerAvatar").textContent = activeSpeaker.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  document.getElementById("interviewerName").textContent = activeSpeaker.name;
  document.getElementById("interviewerTitle").textContent = activeSpeaker.role;

  document.getElementById("questionProgress").textContent = `Q ${s.qIndex + 1} / ${s.questions.length}`;
  const typeChip = document.getElementById("questionTypeChip");
  typeChip.textContent = rawQ.isLiveGenerated ? `✨ ${q.type}` : q.type;
  typeChip.classList.toggle("live-ai", Boolean(rawQ.isLiveGenerated));
  document.getElementById("questionText").textContent = q.prompt;

  let cue = q.cue;
  if (state.focusNote) cue += ` • Focus: ${state.focusNote}`;
  if (state.languageMode === "hi-mix") cue += " • Hinglish Mode: Speak Hindi, English, or mix naturally.";
  if (["ta-IN", "mr-IN", "te-IN"].includes(state.languageMode)) {
    cue += ` • Regional Mode (${getLangMeta().label.split("—")[0].trim()})`;
  }
  cue += rawQ.isLiveGenerated ? " • Live AI Question" : " • Voice-Only Live Turn";
  document.getElementById("interviewerCue").textContent = cue;

  state.liveTranscript = "";
  state.nudgeGivenForQ = false;
  resetTurnTelemetry();
  if (s.qIndex === 0) state.panelEmotion = "neutral";
  renderPanelFacesStage();
  startQuestionTimer();

  const ttsLang = getLangMeta().ttsLang;
  const lastTurn = s.turns[s.turns.length - 1] || null;
  const basePrompt =
    rawQ.isLiveGenerated || QUESTION_I18N[state.languageMode]?.[rawQ.id] || ttsLang === "en-IN" || ttsLang === "hi-mix"
      ? q.prompt
      : rawQ.prompt;

  const spokenText = customSpokenText
    ? customSpokenText
    : rawQ.isLiveGenerated || skipLeadIn
    ? basePrompt
    : `${getNaturalSpokenLeadIn(activeSpeaker.name, s.qIndex, lastTurn, state.languageMode)}${basePrompt}`;

  setCallPhase("interviewer_speaking", "Listen carefully — your mic will open automatically when the interviewer finishes.");
  setLiveCaption("Waiting for interviewer to finish speaking...", true);
  setSilenceProgress(0);
  document.getElementById("micStatusLabel").textContent = `${activeSpeaker.name} is speaking...`;

  await Promise.race([
    speakText(spokenText, {
      speakerId: activeSpeaker.id,
      pitch: activeSpeaker.voicePitch || 1.0,
      emotion: state.panelEmotion === "stern" ? "skeptical" : "neutral",
      pan: activeSpeaker.pan || 0
    }),
    new Promise((resolve) => setTimeout(resolve, state.voiceOutEnabled ? 18000 : 400))
  ]);

  if (!state.session || !views.interview.classList.contains("active") || state.submitting) return;

  // Automatically open candidate's mic for real-time hands-free conversation!
  if (!state.micMuted) {
    await startListeningTurn("main");
  } else {
    setCallPhase("paused", "Mic is muted — click Resume Mic to answer.");
    document.getElementById("micStatusLabel").textContent = "Mic muted";
  }
}

function startQuestionTimer() {
  clearInterval(state.qTimerInterval);
  state.qElapsedSec = 0;
  const el = document.getElementById("questionTimer");
  el.textContent = "00:00";
  state.qTimerInterval = setInterval(() => {
    state.qElapsedSec += 1;
    const m = String(Math.floor(state.qElapsedSec / 60)).padStart(2, "0");
    const s = String(state.qElapsedSec % 60).padStart(2, "0");
    el.textContent = `${m}:${s}`;
    updateLiveTextTelemetry();
  }, 1000);
}

function resetTurnTelemetry() {
  state.recording.usedMic = false;
  state.recording.rmsSamples = [];
  state.recording.mumbleFrames = 0;
  state.recording.silenceStreak = 0;
  state.recording.longSilenceCount = 0;
  state.recording.speechFrames = 0;
  state.recording.hasSpoken = false;
  state.recording.lastSpeechAt = 0;
  state.recording.simOverride = null;
  state.recording.audioBlob = null;
  state.recording.audioChunks = [];
  state.recording.lastPulseWordCount = 0;
  document.getElementById("teleEnergy").textContent = "Volume: --";
  document.getElementById("teleWpm").textContent = "Pace: -- WPM";
  document.getElementById("teleFillers").textContent = "Fillers: 0";
  document.getElementById("mumbleAlert").classList.add("hidden");
  setSilenceProgress(0);
  clearWaveform();
}

function updateLiveTextTelemetry() {
  const text = state.liveTranscript || "";
  const fillers = detectFillers(text);
  const wpm = computeWpm(text, Math.max(state.qElapsedSec, 4));
  document.getElementById("teleFillers").textContent = `Fillers: ${fillers.count}`;
  document.getElementById("teleWpm").textContent = `Pace: ${wpm} WPM`;
}

// Hands-Free Warm-Mic Listening + Smart VAD Auto-End-of-Turn
async function startListeningTurn(target = "main") {
  if (state.recording.active) return;
  stopVoiceOut();

  const mic = await ensureWarmMic();
  if (!mic.ok) {
    if (target === "main") {
      setCallPhase("paused", mic.reason);
      document.getElementById("micStatusLabel").textContent = mic.reason;
      setLiveCaption("Microphone access is required for the live voice interview. Click Allow / Start Mic.", true);
    } else {
      setFixCaption(mic.reason, true);
    }
    return;
  }

  state.recording.target = target;
  state.recording.active = true;
  state.recording.startTime = Date.now();
  state.recording.lastSpeechAt = Date.now();
  state.recording.speechFrames = 0;
  state.recording.hasSpoken = false;
  state.recording.rmsSamples = [];
  state.recording.mumbleFrames = 0;
  state.recording.silenceStreak = 0;
  state.recording.longSilenceCount = 0;
  state.recording.audioBlob = null;
  state.recording.audioChunks = [];
  state.recording.lastPulseWordCount = 0;
  state.recording.usedMic = true;

  if (target === "main") {
    state.liveTranscript = "";
    setCallPhase("listening", "Speak naturally — I'll respond automatically when you pause. Say \"Repeat\" or \"Pass\" anytime.");
    document.getElementById("micStatusLabel").textContent = getActiveGeminiKey()
      ? "Listening live — Panel Head is paying attention..."
      : "Listening live — speak clearly into your mic...";
    setLiveCaption("Listening... start speaking now.", true);
    setSilenceProgress(0);
  } else {
    state.fixTranscript = "";
    const fixBtn = document.getElementById("fixMicBtn");
    if (fixBtn) {
      fixBtn.classList.add("recording");
      fixBtn.textContent = "⏹ Stop & Evaluate";
    }
    setFixCaption("Listening... deliver your improved answer out loud.", true);
  }

  // Fresh MediaRecorder buffer per turn on the warm stream
  if (typeof MediaRecorder !== "undefined" && state.recording.stream) {
    try {
      const preferredTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || "";
      const recorder = mimeType
        ? new MediaRecorder(state.recording.stream, { mimeType })
        : new MediaRecorder(state.recording.stream);
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) state.recording.audioChunks.push(ev.data);
      };
      recorder.start(400);
      state.recording.mediaRecorder = recorder;
    } catch {}
  }

  // Live speech-to-text captions (read-only)
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRec) {
    const rec = new SpeechRec();
    rec.lang = getLangMeta(state.languageMode).speechLang || state.settings.speechLocale || "en-IN";
    rec.continuous = true;
    rec.interimResults = true;
    let committedText = "";

    rec.onresult = (event) => {
      if (!state.recording.active) return;
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          committedText = (committedText + " " + chunk).trim();
        } else {
          interim += chunk + " ";
        }
      }
      const combined = [committedText, interim.trim()].filter(Boolean).join(" ");
      if (combined) {
        if (target === "main") {
          state.liveTranscript = combined;
          setLiveCaption(combined, false);
          updateLiveTextTelemetry();
        } else {
          state.fixTranscript = combined;
          setFixCaption(combined, false);
        }
        state.recording.hasSpoken = true;
        state.recording.lastSpeechAt = Date.now();
      }
    };

    rec.onerror = (ev) => {
      if (target === "main" && state.recording.active) {
        if (ev.error === "network" || ev.error === "service-not-allowed") {
          document.getElementById("micStatusLabel").textContent = getActiveGeminiKey()
            ? "Voice audio active — Gemini Panel Head will hear & judge directly"
            : "Voice captured (captions need Chrome / Gemini AI)";
        } else if (ev.error === "not-allowed") {
          setCallPhase("paused", "Speech permission denied — allow mic in browser settings.");
        }
      }
    };

    // Android Chrome often ends SpeechRecognition early between phrases; restart seamlessly while still listening
    rec.onend = () => {
      if (state.recording.active && state.recording.recognition === rec) {
        try { rec.start(); } catch {}
      }
    };

    try {
      rec.start();
      state.recording.recognition = rec;
    } catch {}
  }

  // Real-time Gemini mid-answer reaction pulse every 4s
  if (target === "main" && getActiveGeminiKey()) {
    clearInterval(state.recording.livePulseTimer);
    state.recording.livePulseTimer = setInterval(async () => {
      if (!state.recording.active || !state.session) return;
      const partial = (state.liveTranscript || "").trim();
      const words = partial ? partial.split(/\s+/).length : 0;
      if (words < 7 || words <= state.recording.lastPulseWordCount + 5) return;
      state.recording.lastPulseWordCount = words;

      const role = getSelectedRole();
      const rawQ = state.session.questions[state.session.qIndex];
      const q = rawQ.isLiveGenerated ? rawQ : getLocalizedQuestion(rawQ);
      const speaker = getActiveSpeaker(role, rawQ);
      const live = await checkLiveReactionWithGemini({
        apiKey: getActiveGeminiKey(),
        role,
        speakerName: speaker.name,
        question: q,
        partialText: partial,
        audioStats: collectAudioStats(),
        language: state.languageMode
      });
      if (live && state.recording.active) {
        setPanelEmotion(live.emotion || "listening");
        updateConfidenceBadge(live.liveCue || (live.isConfidentSoFar ? "Sounding Confident" : "Sounding Hesitant"), live.isConfidentSoFar, true);
      }
    }, 4000);
  }

  drawWaveformLoop();
}

function stopListeningTurn({ keepStream = true } = {}) {
  state.recording.active = false;
  cancelAnimationFrame(state.recording.rafId);
  clearInterval(state.recording.livePulseTimer);
  setSilenceProgress(0);

  if (state.recording.recognition) {
    state.recording.recognition.onend = null;
    try { state.recording.recognition.stop(); } catch {}
    state.recording.recognition = null;
  }

  const finalizeRecorder = new Promise((resolve) => {
    const rec = state.recording.mediaRecorder;
    if (rec && rec.state !== "inactive") {
      rec.onstop = () => {
        if (state.recording.audioChunks.length > 0) {
          state.recording.audioBlob = new Blob(state.recording.audioChunks, {
            type: rec.mimeType || "audio/webm"
          });
        }
        state.recording.mediaRecorder = null;
        resolve();
      };
      try { rec.stop(); } catch {
        state.recording.mediaRecorder = null;
        resolve();
      }
      setTimeout(resolve, 400);
    } else {
      resolve();
    }
  });

  if (!keepStream) {
    releaseWarmMic();
  }

  const fixBtn = document.getElementById("fixMicBtn");
  if (fixBtn) {
    fixBtn.classList.remove("recording");
    fixBtn.textContent = "🎙 Record Spoken Retry";
  }
  document.getElementById("mumbleAlert").classList.add("hidden");
  return finalizeRecorder;
}

function drawWaveformLoop() {
  if (!state.recording.active || !state.recording.analyser) return;
  const analyser = state.recording.analyser;
  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteTimeDomainData(data);

  let sumSq = 0;
  for (let i = 0; i < data.length; i++) {
    const norm = (data[i] - 128) / 128;
    sumSq += norm * norm;
  }
  const rms = Math.sqrt(sumSq / data.length);
  state.recording.rmsSamples.push(rms);

  const now = Date.now();
  if (rms >= 0.022) {
    state.recording.speechFrames += 1;
    state.recording.silenceStreak = 0;
    state.recording.lastSpeechAt = now;
    if (state.recording.speechFrames >= 5) {
      state.recording.hasSpoken = true;
    }
    if (rms < 0.026) {
      state.recording.mumbleFrames += 1;
    }
  } else if (rms < 0.015) {
    state.recording.silenceStreak += 1;
    if (state.recording.silenceStreak === 65) {
      state.recording.longSilenceCount += 1;
    }
  } else {
    state.recording.mumbleFrames += 1;
  }

  if (state.recording.target === "main") {
    const levelPct = Math.min(100, Math.round(rms * 550));
    document.getElementById("teleEnergy").textContent = `Volume: ${levelPct}%`;
    const isMumbling = rms > 0.01 && rms < 0.024 && state.recording.hasSpoken;
    document.getElementById("mumbleAlert").classList.toggle("hidden", !isMumbling);
    setPanelEmotion(isMumbling ? "skeptical" : "listening");
    paintCanvas(data, isMumbling);

    // Hands-free VAD auto-turn-end after natural pause!
    const wordsSoFar = (state.liveTranscript || "").trim().split(/\s+/).filter(Boolean).length;
    const silenceMs = now - state.recording.lastSpeechAt;
    const autoEndMs = wordsSoFar > 0 && wordsSoFar <= 5 ? 2000 : 2600;

    if (state.recording.hasSpoken) {
      const pct = Math.max(0, Math.min(100, ((silenceMs - 500) / (autoEndMs - 500)) * 100));
      setSilenceProgress(pct);
      if (silenceMs >= autoEndMs && !state.submitting) {
        submitCurrentAnswer();
        return;
      }
    } else if (!state.nudgeGivenForQ && now - state.recording.startTime >= 15000 && !state.submitting) {
      state.nudgeGivenForQ = true;
      handleSilentNudge();
      return;
    }
  }

  state.recording.rafId = requestAnimationFrame(drawWaveformLoop);
}

async function handleSilentNudge() {
  if (!state.session || !views.interview.classList.contains("active")) return;
  await stopListeningTurn({ keepStream: true });
  const role = getSelectedRole();
  const s = state.session;
  const rawQ = s.questions[s.qIndex];
  const activeSpeaker = getActiveSpeaker(role, rawQ);

  let nudge = "";
  if (state.languageMode === "bn-IN") {
    nudge = "আমি আপনার উত্তরের অপেক্ষা করছি। প্রশ্নটা কি আবার বলব, নাকি পাস করতে চান?";
  } else if (state.languageMode === "hi-IN") {
    nudge = "मैं आपके जवाब का इंतज़ार कर रहा हूँ। क्या मैं सवाल दोहरा दूँ, या आप इसे पास करना चाहते हैं?";
  } else if (state.languageMode === "hi-mix") {
    nudge = "Take your time — question repeat karoon, ya aap pass karna chahte hain?";
  } else {
    nudge = "Take your time. Would you like me to repeat the question, or would you prefer to pass?";
  }

  setCallPhase("interviewer_speaking", "Interviewer is checking in...");
  showReaction("neutral", `${activeSpeaker.name}: "${nudge}"`);
  await Promise.race([
    speakText(nudge, {
      speakerId: activeSpeaker.id,
      pitch: activeSpeaker.voicePitch || 1.0,
      emotion: "neutral",
      pan: activeSpeaker.pan || 0
    }),
    new Promise((resolve) => setTimeout(resolve, 6500))
  ]);
  if (state.session && views.interview.classList.contains("active") && !state.micMuted) {
    await startListeningTurn("main");
  }
}

function paintCanvas(data, warn) {
  const canvas = document.getElementById("waveformCanvas");
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineWidth = 2;
  ctx.strokeStyle = warn ? "#ef4444" : "#10b981";
  ctx.beginPath();
  const slice = canvas.width / data.length;
  for (let i = 0; i < data.length; i++) {
    const y = (data[i] / 255) * canvas.height;
    if (i === 0) ctx.moveTo(0, y);
    else ctx.lineTo(i * slice, y);
  }
  ctx.stroke();
}

function clearWaveform() {
  const canvas = document.getElementById("waveformCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(148,163,184,0.22)";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height / 2);
  ctx.lineTo(canvas.width, canvas.height / 2);
  ctx.stroke();
}

function collectAudioStats() {
  const samples = state.recording.rmsSamples;
  if (!state.recording.usedMic || samples.length === 0) return { usedMic: false };
  const avgRms = samples.reduce((a, b) => a + b, 0) / samples.length;
  const activeFrames = samples.filter((s) => s >= 0.015).length || 1;
  return {
    usedMic: true,
    avgRms,
    mumbleRatio: state.recording.mumbleFrames / activeFrames,
    longSilenceCount: state.recording.longSilenceCount
  };
}

async function handleRepeatOrClarify(intent, customResponse = null) {
  const role = getSelectedRole();
  const s = state.session;
  const rawQ = s.questions[s.qIndex];
  const q = rawQ.isLiveGenerated ? rawQ : getLocalizedQuestion(rawQ);
  const activeSpeaker = getActiveSpeaker(role, rawQ);

  const key = `${s.qIndex}`;
  if (intent === "repeat") {
    state.questionRepeatMap[key] = (state.questionRepeatMap[key] || 0) + 1;
  }
  const repeatCount = state.questionRepeatMap[key] || 1;

  const localIntent = customResponse || buildLocalIntentResponse({
    intent,
    actor: activeSpeaker.name,
    question: q,
    language: state.languageMode,
    repeatCount
  });

  if (localIntent.compDelta) {
    s.subScores.comp = clampScore(s.subScores.comp + localIntent.compDelta);
    s.totalScore = clampScore(s.totalScore + Math.round(localIntent.compDelta * 0.25));
    updateScoreUI(0);
  }
  appendScoringEvents(localIntent.events || []);
  showReaction("neutral", localIntent.reactionText);
  setPanelEmotion("neutral");
  await loadActiveQuestion({
    customSpokenText: localIntent.spokenText || q.prompt,
    skipLeadIn: true
  });
}

async function submitCurrentAnswer(forcedIntent = null) {
  if (state.submitting || !state.session) return;
  state.submitting = true;

  try {
    if (state.recording.active) {
      await stopListeningTurn({ keepStream: true });
    }

    const role = getSelectedRole();
    const s = state.session;
    const rawQ = s.questions[s.qIndex];
    const q = rawQ.isLiveGenerated ? rawQ : getLocalizedQuestion(rawQ);
    const activeSpeaker = getActiveSpeaker(role, rawQ);
    const audioStats = collectAudioStats();
    const audioBlob = state.recording.audioBlob;
    const geminiKey = getActiveGeminiKey();
    let answerText = (state.liveTranscript || "").trim();

    // Immediate zero-latency check for button or short spoken Repeat / Clarify / Pass
    const wordCount = answerText ? answerText.split(/\s+/).filter(Boolean).length : 0;
    const quickIntent = forcedIntent || (wordCount > 0 && wordCount <= 10 ? detectConversationalIntent(answerText) : null);

    if (quickIntent === "repeat" || quickIntent === "clarify") {
      state.submitting = false;
      await handleRepeatOrClarify(quickIntent);
      return;
    }

    if (!forcedIntent && !answerText && !(audioBlob && geminiKey)) {
      state.submitting = false;
      setCallPhase("listening", "I didn't catch that — speak a bit louder, or say \"Repeat\" / \"Pass\".");
      if (!state.micMuted) await startListeningTurn("main");
      return;
    }

    setCallPhase("evaluating", geminiKey ? "Panel Head is listening to your voice & deciding marks..." : "Evaluating your response...");
    document.getElementById("micStatusLabel").textContent = "Panel Head reviewing your turn...";

    let result;
    if (quickIntent === "pass") {
      const localPass = buildLocalIntentResponse({
        intent: "pass",
        actor: activeSpeaker.name,
        question: q,
        language: state.languageMode
      });
      result = {
        ...localPass,
        fillers: { count: 0, words: [] },
        wpm: 0,
        wordCount: 0,
        coachingNote: q.idealFramework
      };
      if (geminiKey && s.qIndex + 1 < s.questions.length) {
        const nextSpeaker = getActiveSpeaker(role, s.questions[s.qIndex + 1]);
        const aiPass = await evaluateWithOptionalGemini({
          apiKey: geminiKey,
          role,
          speakerName: activeSpeaker.name,
          question: q,
          answerText: "I would like to pass this question.",
          audioBlob: null,
          audioStats: { usedMic: false },
          localResult: result,
          language: state.languageMode,
          focusNote: state.focusNote,
          intensity: s.intensity,
          recentHistory: s.turns,
          nextSpeakerName: nextSpeaker.name,
          generateNextQuestion: true
        });
        if (aiPass?.nextQuestionObj) {
          s.questions[s.qIndex + 1] = {
            ...aiPass.nextQuestionObj,
            memberId: s.questions[s.qIndex + 1]?.memberId
          };
        }
        if (aiPass?.reactionText) result.reactionText = aiPass.reactionText;
      }
      answerText = "(Passed question)";
      s.passCount = (s.passCount || 0) + 1;
    } else {
      result = evaluateTurnLocally({
        question: rawQ,
        role,
        speakerName: activeSpeaker.name,
        answerText: answerText || "(Spoken voice response)",
        durationSec: Math.max(state.qElapsedSec, 6),
        audioStats,
        intensity: s.intensity,
        language: state.languageMode
      });

      if (geminiKey) {
        const hasNextTurn = s.qIndex + 1 < s.questions.length;
        const nextSpeaker = hasNextTurn ? getActiveSpeaker(role, s.questions[s.qIndex + 1]) : activeSpeaker;
        result = await evaluateWithOptionalGemini({
          apiKey: geminiKey,
          role,
          speakerName: activeSpeaker.name,
          question: q,
          answerText,
          audioBlob,
          audioStats,
          localResult: result,
          language: state.languageMode,
          focusNote: state.focusNote,
          intensity: s.intensity,
          recentHistory: s.turns,
          nextSpeakerName: nextSpeaker.name,
          generateNextQuestion: hasNextTurn
        });

        // Honor audio-detected repeat / clarify even if browser STT missed it!
        if (result.intent === "repeat" || result.intent === "clarify") {
          state.submitting = false;
          await handleRepeatOrClarify(result.intent, result);
          return;
        }
        if (result.intent === "pass") {
          s.passCount = (s.passCount || 0) + 1;
        }
        if (result.nextQuestionObj && hasNextTurn) {
          s.questions[s.qIndex + 1] = {
            ...result.nextQuestionObj,
            memberId: s.questions[s.qIndex + 1]?.memberId
          };
        }
        if (result.transcript && !answerText) {
          answerText = result.transcript;
          state.liveTranscript = answerText;
          setLiveCaption(answerText, false);
        }
        if (result.geminiError) {
          result.events.push({ type: "neutral", text: `Gemini note: ${result.geminiError}` });
        }
      }
    }

    const finalAnswerText = answerText || result.transcript || "(Voice response)";

    // Update Panel Head marks
    s.subScores.conf = clampScore(s.subScores.conf + (result.confDelta || 0));
    s.subScores.acc = clampScore(s.subScores.acc + (result.accDelta || 0));
    s.subScores.comp = clampScore(s.subScores.comp + (result.compDelta || 0));
    s.totalScore = clampScore(s.totalScore + (result.totalDelta || 0));
    if (result.isRight) s.rightCount += 1;

    s.turns.push({
      questionId: q.id,
      questionType: q.type,
      speakerName: activeSpeaker.name,
      prompt: q.prompt,
      idealFramework: q.idealFramework,
      answerText: finalAnswerText,
      ...result
    });

    const reactionEmotion =
      result.aiEmotion ||
      (result.reactionTone === "positive" ? "impressed" : result.reactionTone === "negative" ? "stern" : "neutral");

    updateScoreUI(result.totalDelta || 0);
    updateConfidenceBadge(
      result.confidenceVerdict || (result.isConfident ? "Confident & Clear" : "Not Confident"),
      result.isConfident,
      Boolean(result.usedGemini)
    );
    appendScoringEvents(result.events || []);
    showReaction(result.reactionTone || "neutral", result.reactionText);
    setPanelEmotion(reactionEmotion);
    appendTurnFeed(s.qIndex + 1, q.prompt, finalAnswerText, result);

    setCallPhase("interviewer_speaking", "Panel Head is responding...");
    const spokenReaction = (result.reactionText || "").replace(/^[^:]+:\s*"?/, "").replace(/"$/, "");
    await Promise.race([
      speakText(spokenReaction, {
        speakerId: activeSpeaker.id,
        pitch: activeSpeaker.voicePitch || 1.0,
        emotion: reactionEmotion,
        pan: activeSpeaker.pan || 0
      }),
      new Promise((resolve) => setTimeout(resolve, state.voiceOutEnabled ? 11000 : 600))
    ]);

    state.submitting = false;
    if (s.qIndex + 1 < s.questions.length) {
      s.qIndex += 1;
      if (views.interview.classList.contains("active")) {
        await loadActiveQuestion({ skipLeadIn: Boolean(result.nextQuestionObj) });
      }
    } else {
      finishInterview();
    }
  } finally {
    state.submitting = false;
  }
}

function clampScore(v) {
  return Math.max(5, Math.min(100, Math.round(v)));
}

function updateScoreUI(delta) {
  const s = state.session;
  document.getElementById("liveScoreValue").textContent = String(s.totalScore);

  const ring = document.getElementById("scoreRingFg");
  const circumference = 314;
  ring.style.strokeDashoffset = String(circumference - (s.totalScore / 100) * circumference);
  ring.style.stroke = s.totalScore >= 72 ? "#10b981" : s.totalScore >= 48 ? "#818cf8" : "#ef4444";

  const verdict =
    s.totalScore >= 80 ? "Panel Ready" :
    s.totalScore >= 62 ? "Competitive" :
    s.totalScore >= 45 ? "Borderline" : "At Risk";
  document.getElementById("liveVerdict").textContent = verdict;

  document.getElementById("subConfVal").textContent = `${s.subScores.conf}%`;
  document.getElementById("subConfBar").style.width = `${s.subScores.conf}%`;
  document.getElementById("subAccVal").textContent = `${s.subScores.acc}%`;
  document.getElementById("subAccBar").style.width = `${s.subScores.acc}%`;
  document.getElementById("subCompVal").textContent = `${s.subScores.comp}%`;
  document.getElementById("subCompBar").style.width = `${s.subScores.comp}%`;

  const deltaPill = document.getElementById("liveDeltaPill");
  if (delta !== 0) {
    deltaPill.classList.remove("hidden", "up", "down");
    deltaPill.classList.add(delta > 0 ? "up" : "down");
    deltaPill.textContent = delta > 0 ? `+${delta} pts` : `${delta} pts`;
  }

  const passBadge = document.getElementById("passProgressBadge");
  if (passBadge) {
    const passedNow = s.rightCount >= PASS_RIGHT_ANSWERS;
    passBadge.classList.toggle("passed", passedNow);
    passBadge.textContent = passedNow
      ? `Right Answers: ${s.rightCount} / ${s.questions.length} • PASS CUTOFF CLEARED (${PASS_RIGHT_ANSWERS}+)`
      : `Right Answers: ${s.rightCount} / ${s.questions.length} • Need ${PASS_RIGHT_ANSWERS} to Pass`;
  }
}

function appendScoringEvents(events) {
  const list = document.getElementById("scoreEventLog");
  events.forEach((ev) => {
    const li = document.createElement("li");
    li.className = `event-item ${ev.type}`;
    li.textContent = ev.text;
    list.prepend(li);
  });
}

function showReaction(tone, text) {
  const toast = document.getElementById("reactionToast");
  toast.classList.remove("hidden", "positive", "negative");
  if (tone === "positive") toast.classList.add("positive");
  if (tone === "negative") toast.classList.add("negative");
  document.getElementById("reactionTag").textContent =
    tone === "positive" ? "PANEL IMPRESSED" : tone === "negative" ? "PRESSURE PUSHBACK" : "PANEL NOTE";
  document.getElementById("reactionText").textContent = text;
}

function appendTurnFeed(num, prompt, answer, result) {
  const feed = document.getElementById("turnFeed");
  const card = document.createElement("div");
  card.className = "turn-card";
  const sign = result.totalDelta >= 0 ? `+${result.totalDelta}` : `${result.totalDelta}`;
  card.innerHTML = `
    <strong>Q${num} (${sign} pts):</strong> ${escapeHtml(prompt)}<br/>
    <span style="color:#94a3b8;">You: "${escapeHtml(answer.slice(0, 140))}${answer.length > 140 ? "..." : ""}"</span>
  `;
  feed.prepend(card);
}

function finishInterview() {
  clearInterval(state.qTimerInterval);
  if (state.recording.active) stopListeningTurn({ keepStream: false });
  releaseWarmMic();
  stopVoiceOut();

  const s = state.session;
  const passed = s.rightCount >= PASS_RIGHT_ANSWERS;
  const history = loadHistory();
  history.unshift({
    id: s.id,
    candidateId: s.candidateId,
    roleName: s.roleName,
    interviewerName: s.interviewerName,
    intensity: s.intensity,
    score: s.totalScore,
    rightCount: s.rightCount,
    passed,
    turnsCount: s.turns.length,
    date: new Date().toLocaleString("en-IN")
  });
  saveHistory(history);
  renderReport();
  switchView("report");
}

function updateReportPassBanner() {
  const s = state.session;
  const passed = s.rightCount >= PASS_RIGHT_ANSWERS;
  const passEl = document.getElementById("reportPassBadge");
  passEl.className = `pass-verdict-banner ${passed ? "passed" : "failed"}`;
  passEl.textContent = passed
    ? `PASSED — ${s.rightCount} / ${s.turns.length} Right Answers (Minimum ${PASS_RIGHT_ANSWERS} Required)`
    : `NOT PASSED — ${s.rightCount} / ${s.turns.length} Right Answers (Minimum ${PASS_RIGHT_ANSWERS} Required)`;
}

function renderReport() {
  const s = state.session;
  document.getElementById("reportTrackBadge").textContent = `${s.roleName.toUpperCase()} • ID: ${s.candidateId} • ${s.intensity.toUpperCase()}`;
  updateReportPassBanner();
  document.getElementById("reportHeadline").textContent = `Final Score: ${s.totalScore} / 100 (${s.rightCount} Right)`;
  document.getElementById("reportSummaryText").textContent =
    s.rightCount >= PASS_RIGHT_ANSWERS
      ? `${s.interviewerName} cleared you past the ${PASS_RIGHT_ANSWERS}-right-answer cutoff! Refine any minor dips in the Fix Lab below.`
      : `You answered ${s.rightCount} correctly out of ${s.turns.length}. At least ${PASS_RIGHT_ANSWERS} right answers are required to pass—use the Fix Lab below to improve.`;

  // Weakest turn for Replay & Fix
  const fixLab = document.getElementById("fixLabSection");
  if (s.turns.length === 0) {
    fixLab.classList.add("hidden");
  } else {
    fixLab.classList.remove("hidden");
    const weakest = [...s.turns].sort((a, b) => a.totalDelta - b.totalDelta)[0];
    state.weakestTurn = weakest;
    document.getElementById("fixScoreCompare").innerHTML =
      `<span class="delta-pill ${weakest.totalDelta >= 0 ? "up" : "down"}">Original: ${weakest.totalDelta >= 0 ? "+" : ""}${weakest.totalDelta} pts</span>`;
    document.getElementById("fixQuestionPrompt").textContent = weakest.prompt;
    document.getElementById("fixDiagnosis").textContent =
      weakest.trappedReason
        ? `Why points dropped: ${weakest.trappedReason}`
        : `Fillers detected: ${weakest.fillers.count} • ${weakest.events.map((e) => e.text).join(" | ")}`;
    document.getElementById("fixFramework").innerHTML =
      `<strong>Winning Panel Formula:</strong> ${weakest.idealFramework}`;
    state.fixTranscript = "";
    setFixCaption('Click "Record Spoken Retry" and deliver your improved answer out loud.', true);
    document.getElementById("fixResultBox").classList.add("hidden");
  }

  const auditList = document.getElementById("turnAuditList");
  auditList.innerHTML = "";
  s.turns.forEach((t, idx) => {
    const item = document.createElement("div");
    item.className = "audit-item";
    const sign = t.totalDelta >= 0 ? `+${t.totalDelta}` : `${t.totalDelta}`;
    item.innerHTML = `
      <div class="audit-head">
        <strong>Q${idx + 1} • ${escapeHtml(t.questionType)} ${t.isRight ? "✅ Right" : "❌ Weak/Wrong"} • ${escapeHtml(t.confidenceVerdict || (t.isConfident ? "Confident" : "Hesitant"))}</strong>
        <span class="delta-pill ${t.totalDelta >= 0 ? "up" : "down"}">${sign} pts</span>
      </div>
      <p style="margin:0 0 6px;">${escapeHtml(t.prompt)}</p>
      <p style="margin:0 0 8px;color:#94a3b8;font-size:0.88rem;">Your answer: "${escapeHtml(t.answerText)}"</p>
      <div style="font-size:0.83rem;color:#cbd5e1;">
        ${(t.events || []).map((e) => `• ${escapeHtml(e.text)}`).join("<br/>")}
      </div>
    `;
    auditList.appendChild(item);
  });
}

async function submitFixRetry() {
  if (state.recording.active) await stopListeningTurn({ keepStream: true });
  let text = (state.fixTranscript || "").trim();
  const audioBlob = state.recording.audioBlob;
  const geminiKey = getActiveGeminiKey();
  if ((!text && !(audioBlob && geminiKey)) || !state.weakestTurn) {
    setFixCaption("No spoken answer captured yet — click Record Spoken Retry and speak clearly.", true);
    return;
  }

  const role = getSelectedRole();
  const question = role.questions.find((q) => q.id === state.weakestTurn.questionId) || role.questions[0];
  let retryRes = evaluateTurnLocally({
    question,
    role,
    speakerName: state.weakestTurn.speakerName,
    answerText: text || "(Spoken audio answer)",
    durationSec: 18,
    audioStats: collectAudioStats(),
    intensity: state.session.intensity,
    language: state.languageMode
  });

  if (geminiKey) {
    retryRes = await evaluateWithOptionalGemini({
      apiKey: geminiKey,
      role,
      speakerName: state.weakestTurn.speakerName,
      question: getLocalizedQuestion(question),
      answerText: text,
      audioBlob,
      audioStats: collectAudioStats(),
      localResult: retryRes,
      language: state.languageMode
    });
    if (retryRes.transcript && !text) {
      text = retryRes.transcript;
      state.fixTranscript = text;
      setFixCaption(text, false);
    }
  }

  const improvement = retryRes.totalDelta - state.weakestTurn.totalDelta;
  const box = document.getElementById("fixResultBox");
  box.classList.remove("hidden");
  box.innerHTML = `
    <strong>Retry Result: ${retryRes.totalDelta >= 0 ? "+" : ""}${retryRes.totalDelta} pts</strong>
    (${improvement >= 0 ? `+${improvement} improvement` : `${improvement} change`} vs original) •
    <strong>${escapeHtml(retryRes.confidenceVerdict || (retryRes.isConfident ? "Confident" : "Not Confident"))}</strong><br/>
    <span>${escapeHtml(retryRes.reactionText)}</span>
  `;

  if (improvement > 0 && !state.session.fixedWeakTurn) {
    state.session.fixedWeakTurn = true;
    state.session.totalScore = clampScore(state.session.totalScore + improvement);
  }
  if (!state.weakestTurn.isRight && retryRes.isRight && !state.session.fixedRightTurn) {
    state.session.fixedRightTurn = true;
    state.session.rightCount += 1;
    updateReportPassBanner();
  }
  document.getElementById("reportHeadline").textContent = `Updated Score: ${state.session.totalScore} / 100 (${state.session.rightCount} Right)`;
}

function renderHistory() {
  const list = document.getElementById("historyList");
  const items = loadHistory();
  if (items.length === 0) {
    list.innerHTML = `<div class="history-card">No interviews completed yet. Pick a role in the Interview Arena!</div>`;
    return;
  }
  list.innerHTML = items
    .map(
      (item) => `
      <div class="history-card">
        <div class="audit-head">
          <strong>${escapeHtml(item.roleName)}</strong>
          <span class="delta-pill ${item.passed ? "up" : "down"}">${item.passed ? "PASSED" : "NOT PASSED"} • ${Number(item.score) || 0}/100</span>
        </div>
        <div style="font-size:0.84rem;color:#94a3b8;">ID: ${escapeHtml(item.candidateId || "GUEST-01")} • Right: ${escapeHtml(item.rightCount ?? "?")}/${Number(item.turnsCount) || 0} (Pass: ${PASS_RIGHT_ANSWERS})</div>
        <div style="font-size:0.8rem;color:#64748b;margin-top:6px;">${escapeHtml(item.date)} • ${escapeHtml(item.interviewerName)}</div>
      </div>
    `
    )
    .join("");
}

// Founder Revenue Calculator
function formatINR(num) {
  return "₹" + Number(num).toLocaleString("en-IN");
}

function updateRevenueCalc() {
  const b2cPrice = Number(document.getElementById("rngB2cPrice").value);
  const b2cUsers = Number(document.getElementById("rngB2cUsers").value);
  const b2bCount = Number(document.getElementById("rngB2bCount").value);
  const b2bPrice = Number(document.getElementById("rngB2bPrice").value);

  document.getElementById("valB2cPrice").textContent = formatINR(b2cPrice);
  document.getElementById("valB2cUsers").textContent = String(b2cUsers);
  document.getElementById("valB2bCount").textContent = String(b2bCount);
  document.getElementById("valB2bPrice").textContent = formatINR(b2bPrice);

  const b2cRev = b2cPrice * b2cUsers;
  const b2bRev = b2bCount * b2bPrice;
  const total = b2cRev + b2bRev;

  document.getElementById("mrrB2cSplit").textContent = formatINR(b2cRev);
  document.getElementById("mrrB2bSplit").textContent = formatINR(b2bRev);
  document.getElementById("mrrTotalDisplay").textContent = formatINR(total);

  const badge = document.getElementById("mrrStatusBadge");
  if (total >= 300000) {
    badge.textContent = "Target Achieved (₹3L+ / Month Zone)";
    badge.style.background = "rgba(16, 185, 129, 0.2)";
    badge.style.color = "#6ee7b7";
  } else {
    badge.textContent = `${formatINR(300000 - total)} short of ₹3L/month goal`;
    badge.style.background = "rgba(245, 158, 11, 0.2)";
    badge.style.color = "#fcd34d";
  }
}

// Wire Events
function init() {
  renderRoleGrid();
  updateSelectedSummary();
  updateHistoryChip();
  updateGeminiStatusPill();
  checkServerCapabilities();
  refreshMicPermissionStatus();
  clearWaveform();

  document.getElementById("setupAllowMicBtn")?.addEventListener("click", async () => {
    const res = await ensureWarmMic();
    if (res.ok) {
      // Release immediately on setup screen so mic light turns off until interview starts
      releaseWarmMic();
      showMicPermissionBanner(false);
    }
    refreshMicPermissionStatus();
  });
  document.getElementById("retryMicPermBtn")?.addEventListener("click", async () => {
    const res = await ensureWarmMic();
    if (res.ok && state.session && views.interview.classList.contains("active") && !state.micMuted) {
      await startListeningTurn("main");
    }
  });

  document.getElementById("brandHomeBtn").addEventListener("click", () => switchView("setup"));
  document.querySelectorAll(".top-actions .pill-btn[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll("#intensityGroup .seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.intensity = btn.dataset.intensity;
      document.querySelectorAll("#intensityGroup .seg-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("intensityDesc").textContent = INTENSITY_MULTIPLIERS[state.intensity].label;
      updateSelectedSummary();
    });
  });

  document.getElementById("candidateNameInput").addEventListener("input", updateSelectedSummary);
  document.getElementById("resetSeenIdBtn").addEventListener("click", () => {
    const role = getSelectedRole();
    resetSeenForCandidate(getCandidateKey(), role.id);
    updateSelectedSummary();
  });
  document.getElementById("startInterviewBtn").addEventListener("click", startInterview);
  document.getElementById("toggleMicBtn").addEventListener("click", async () => {
    if (state.turnPhase === "paused" && !state.micMuted) {
      await startListeningTurn("main");
      return;
    }
    state.micMuted = !state.micMuted;
    if (state.micMuted) {
      if (state.recording.active && state.recording.target === "main") {
        await stopListeningTurn({ keepStream: true });
      }
      setCallPhase("paused", "Mic muted — click Resume Mic whenever you're ready.");
      document.getElementById("micStatusLabel").textContent = "Mic muted";
    } else if (state.session && views.interview.classList.contains("active") && state.turnPhase !== "interviewer_speaking" && state.turnPhase !== "evaluating") {
      await startListeningTurn("main");
    } else {
      setCallPhase(state.turnPhase);
    }
  });
  document.getElementById("doneSpeakingBtn").addEventListener("click", () => submitCurrentAnswer());
  document.getElementById("repeatQuestionBtn").addEventListener("click", () => submitCurrentAnswer("repeat"));
  document.getElementById("passQuestionBtn").addEventListener("click", () => submitCurrentAnswer("pass"));
  document.getElementById("fixMicBtn").addEventListener("click", async () => {
    if (state.recording.active && state.recording.target === "fix") {
      await stopListeningTurn({ keepStream: false });
      await submitFixRetry();
    } else {
      await startListeningTurn("fix");
    }
  });

  document.getElementById("roomLanguageSelect").addEventListener("change", (e) => {
    state.languageMode = e.target.value;
    document.getElementById("languageSelect").value = state.languageMode;
    if (views.interview.classList.contains("active") && state.session) {
      stopVoiceOut();
      loadActiveQuestion();
    }
  });

  document.getElementById("toggleVoiceOutBtn").addEventListener("click", (e) => {
    state.voiceOutEnabled = !state.voiceOutEnabled;
    e.currentTarget.textContent = state.voiceOutEnabled ? "🔊 Voice On" : "🔇 Muted";
    if (!state.voiceOutEnabled) stopVoiceOut();
  });

  document.getElementById("endEarlyBtn").addEventListener("click", finishInterview);
  document.getElementById("backToSetupBtn").addEventListener("click", () => switchView("setup"));
  document.getElementById("retakeSameBtn").addEventListener("click", startInterview);
  document.getElementById("submitFixBtn").addEventListener("click", submitFixRetry);

  document.getElementById("clearHistoryBtn").addEventListener("click", () => {
    saveHistory([]);
    renderHistory();
  });

  ["rngB2cPrice", "rngB2cUsers", "rngB2bCount", "rngB2bPrice"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateRevenueCalc);
  });

  // Settings & Gemini AI Modal
  const modal = document.getElementById("settingsModal");
  const testStatusEl = document.getElementById("geminiTestStatus");
  const openSettingsModal = () => {
    document.getElementById("geminiKeyInput").value = state.settings.geminiKey || "";
    document.getElementById("speechLocaleInput").value = state.settings.speechLocale || "en-IN";
    testStatusEl.classList.add("hidden");
    modal.classList.remove("hidden");
  };
  document.getElementById("openSettingsBtn").addEventListener("click", openSettingsModal);
  document.getElementById("geminiStatusBtn").addEventListener("click", openSettingsModal);
  document.getElementById("closeSettingsBtn").addEventListener("click", () => modal.classList.add("hidden"));
  document.getElementById("clearKeyBtn").addEventListener("click", () => {
    document.getElementById("geminiKeyInput").value = "";
    state.settings.geminiKey = "";
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    updateGeminiStatusPill();
    testStatusEl.className = "gemini-test-status";
    testStatusEl.textContent = "API key cleared.";
    testStatusEl.classList.remove("hidden");
  });
  document.getElementById("testGeminiKeyBtn").addEventListener("click", async () => {
    const key = document.getElementById("geminiKeyInput").value.trim() || (state.serverGemini ? "__SERVER__" : "");
    testStatusEl.className = "gemini-test-status";
    testStatusEl.textContent = "Testing Gemini 3.8 Flash connection...";
    testStatusEl.classList.remove("hidden");
    try {
      await testGeminiApiKey(key);
      testStatusEl.className = "gemini-test-status ok";
      testStatusEl.textContent = "✅ Connected! Gemini 3.8 Flash real-time AI judge & voice evaluator is ready.";
    } catch (err) {
      testStatusEl.className = "gemini-test-status err";
      testStatusEl.textContent = `❌ Connection failed: ${err?.message || "Invalid key or network error"}`;
    }
  });
  document.getElementById("saveSettingsBtn").addEventListener("click", () => {
    state.settings = {
      geminiKey: document.getElementById("geminiKeyInput").value.trim(),
      speechLocale: document.getElementById("speechLocaleInput").value
    };
    localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings));
    updateGeminiStatusPill();
    modal.classList.add("hidden");
  });
}

init();
