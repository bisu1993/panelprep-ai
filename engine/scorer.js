/**
 * Live audio telemetry + rubric & bluff scoring engine.
 * Evaluates vocal confidence (energy/mumbling), filler words, pace (WPM),
 * role-specific accuracy/traps, and optional Gemini LLM feedback.
 */

import { QUESTION_I18N } from "../data/i18n.js";

const ASCII_FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|basically|actually|you know|sort of|kind of|i mean|matlab|yaani|arrey|mane|asole)\b/gi;
const UNICODE_FILLER_REGEX = /(?:^|[\s,।!?])(मतलब|यानी|अरे|वो|মানে|আসলে|কী যেন)(?=$|[\s,।!?])/gi;
const WEAK_HEDGE_REGEX = /\b(maybe|i guess|i think maybe|probably|not sure|whatever|stuff|things|shayad|hoyto)\b/gi;

export const INTENSITY_MULTIPLIERS = {
  warmup: { penaltyMult: 0.7, bonusMult: 1.15, label: "Supportive coaching, gentler penalties." },
  standard: { penaltyMult: 1.0, bonusMult: 1.0, label: "Realistic follow-up cross-questions, balanced penalties." },
  pressure: { penaltyMult: 1.35, bonusMult: 0.9, label: "Strict panel mode: heavy point cuts for mumbling, fillers, or bluffing." }
};

export function detectFillers(text) {
  const ascii = text.match(ASCII_FILLER_REGEX) || [];
  const uni = [...text.matchAll(UNICODE_FILLER_REGEX)].map((m) => m[1]);
  const all = [...ascii, ...uni];
  return {
    count: all.length,
    words: [...new Set(all.map((w) => w.toLowerCase()))]
  };
}

export function detectHedges(text) {
  const matches = text.match(WEAK_HEDGE_REGEX) || [];
  return matches.length;
}

export function computeWpm(text, durationSec) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (!words) return 0;
  const effectiveSec = Math.max(durationSec, 4);
  return Math.round((words / effectiveSec) * 60);
}

/**
 * Detect spoken conversational intents ("repeat", "clarify", "pass") across
 * English, Banglish, Bengali, Hindi, and Hinglish.
 */
export function detectConversationalIntent(text) {
  const clean = (text || "").trim();
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const words = clean.split(/\s+/).filter(Boolean).length;

  const repeatPatterns = [
    /\b(can you repeat|could you repeat|please repeat|repeat (that|please|the question|again)|say that again|come again|pardon( me)?|sorry.{0,12}repeat|didn'?t (hear|catch|understand)|did not (hear|catch|understand)|don'?t understand|one more time)\b/i,
    /\b(abar bol(ben|un|o|e)|ekbar abar|bujhte par(i|l)am na|bujhte parini|shunte paini|dobara bol(iye|o)|phir se bol(iye|o)|ek baar aur|samajh nahi aaya|sunai nahi diya)\b/i,
    /(আবার বলুন|আবার বলবেন|একবার আবার|বুঝতে পারিনি|বুঝলাম না|শুনতে পাইনি|फिर से बोलिए|दोबारा बोलिए|एक बार और|समझ नहीं आया|सुनाई नहीं दिया)/
  ];
  if (repeatPatterns.some((re) => re.test(lower))) {
    return "repeat";
  }

  const clarifyPatterns = [
    /\b(what do you mean|could you clarify|can you clarify|clarify (that|the question)|explain the question|rephrase( the question)?|not clear)\b/i,
    /\b(ki bolte chan|ki mane|bujhiye bol(ben|un)|matlab kya hai)\b/i,
    /(কী বলতে চান|বুঝিয়ে বলুন|স্পষ্ট করে বলুন|क्या मतलब है|स्पष्ट कीजिए)/
  ];
  if (clarifyPatterns.some((re) => re.test(lower))) {
    return "clarify";
  }

  const strongPassPatterns = [
    /\b(i (want|would like) to pass|i'?ll pass|let me pass|pass (this|please|the question)|skip (this|please|the question)|next question( please)?|move (on|to the next)|can we skip|i don'?t know.{0,18}(pass|skip|next)|ami pass korte chai|pass korchi|chere din|agla sawal|next sawal)\b/i,
    /(পাস করতে চাই|পাস করছি|পরের প্রশ্ন|ছেড়ে দিন|स्किप कीजिए|अगला सवाल|पास करना चाहता|पास करना चाहती)/
  ];
  if (strongPassPatterns.some((re) => re.test(lower))) {
    return "pass";
  }

  // Short bare utterances like "pass", "skip", "পাস", "next"
  if (words <= 4 && /\b(pass|skip|next)\b/i.test(lower)) {
    return "pass";
  }
  if (words <= 4 && /(পাস|স্কিপ|पास|स्किप)/.test(clean)) {
    return "pass";
  }

  return null;
}

/**
 * Natural spoken response when candidate asks to repeat, clarify, or pass.
 */
export function buildLocalIntentResponse({
  intent,
  actor,
  question,
  language = "en-IN",
  repeatCount = 1
}) {
  if (intent === "repeat") {
    const polite = repeatCount <= 1;
    let lead = "";
    if (language === "bn-IN") {
      lead = polite
        ? "অবশ্যই, আমি আবার বলছি—মন দিয়ে শুনুন। "
        : "ঠিক আছে, আমি আরেকবার পরিষ্কার করে বলছি। ";
    } else if (language === "hi-IN") {
      lead = polite
        ? "बिल्कुल, मैं फिर से दोहरा देता हूँ—ध्यान से सुनिए। "
        : "ठीक है, मैं एक बार और साफ़-साफ़ बोलता हूँ। ";
    } else if (language === "hi-mix") {
      lead = polite
        ? "Sure, main phir se repeat karta hoon — dhyan se suniye. "
        : "Okay, ek baar aur clearly bol raha hoon. ";
    } else {
      lead = polite
        ? "Of course, let me repeat that clearly for you. "
        : "Alright, let me say it one more time slowly. ";
    }
    return {
      intent: "repeat",
      spokenText: `${lead}${question.prompt}`,
      reactionText: `${actor}: "${lead.trim()}"`,
      compDelta: repeatCount >= 2 ? -1 : 0,
      events: [
        {
          type: repeatCount >= 2 ? "down" : "neutral",
          text: repeatCount >= 2
            ? `Asked to repeat again (${repeatCount}x) (-1 Composure)`
            : "Candidate asked to repeat the question — no penalty"
        }
      ]
    };
  }

  if (intent === "clarify") {
    const hint = question.cue || "Keep your response practical and direct.";
    let text = "";
    if (language === "bn-IN") {
      text = `আমি সহজভাবে বোঝাচ্ছি: ${question.prompt} মূলত দেখতে চাইছি আপনি বাস্তবে কীভাবে বিষয়টা সামলাবেন।`;
    } else if (language === "hi-IN") {
      text = `सरल शब्दों में: ${question.prompt} मैं यह समझना चाहता हूँ कि वास्तविक स्थिति में आपका दृष्टिकोण क्या होगा।`;
    } else if (language === "hi-mix") {
      text = `Simple terms mein: ${question.prompt} Basically hum aapka practical approach dekhna chahte hain.`;
    } else {
      text = `Let me put it more simply. ${question.prompt} ${hint}`;
    }
    return {
      intent: "clarify",
      spokenText: text,
      reactionText: `${actor}: "${text}"`,
      compDelta: 0,
      events: [{ type: "neutral", text: "Candidate asked for clarification — panel reframed question" }]
    };
  }

  // "pass"
  let passLine = "";
  if (language === "bn-IN") {
    passLine = "ঠিক আছে, আমি নোট করে নিলাম যে আপনি এই প্রশ্নটা পাস করতে চাইছেন। চলুন পরের প্রশ্নে যাই।";
  } else if (language === "hi-IN") {
    passLine = "ठीक है, मैंने नोट कर लिया। आप इस प्रश्न को पास कर रहे हैं—चलिए आगे बढ़ते हैं।";
  } else if (language === "hi-mix") {
    passLine = "Alright, noted — hum yeh question pass karte hain. Chaliye next dekhte hain.";
  } else {
    passLine = "Alright, noted — we'll pass on that one and move forward.";
  }
  return {
    intent: "pass",
    spokenText: passLine,
    reactionText: `${actor}: "${passLine}"`,
    confDelta: 0,
    accDelta: -4,
    compDelta: 0,
    totalDelta: -2,
    isRight: false,
    isConfident: false,
    confidenceVerdict: "Passed Question",
    reactionTone: "neutral",
    events: [{ type: "down", text: "Question passed by candidate (-4 Accuracy, honest skip)" }]
  };
}

/**
 * Evaluate a single interview turn locally using audio metrics + role rubric.
 */
export function evaluateTurnLocally({
  question,
  role,
  speakerName,
  answerText,
  durationSec,
  audioStats,
  intensity = "standard",
  language = "en-IN"
}) {
  const actor = speakerName || role.interviewerName;
  const langPack = QUESTION_I18N[language]?.[question.id] || null;
  const hiPack = QUESTION_I18N["hi-IN"]?.[question.id] || null;
  const bnPack = QUESTION_I18N["bn-IN"]?.[question.id] || null;
  const mult = INTENSITY_MULTIPLIERS[intensity] || INTENSITY_MULTIPLIERS.standard;
  const clean = answerText.trim();
  const wordCount = clean.split(/\s+/).filter(Boolean).length;
  const fillers = detectFillers(clean);
  const hedges = detectHedges(clean);
  const wpm = computeWpm(clean, durationSec);

  const events = [];
  let confDelta = 0;
  let accDelta = 0;
  let compDelta = 0;

  // 1. Audio / Mumble & Vocal Energy Checks
  if (audioStats && audioStats.usedMic) {
    if (audioStats.mumbleRatio > 0.35 || audioStats.avgRms < 0.028) {
      const cut = Math.round(7 * mult.penaltyMult);
      confDelta -= cut;
      events.push({ type: "down", text: `Mumbling / low vocal energy detected (-${cut} Confidence)` });
    } else if (audioStats.avgRms >= 0.045 && audioStats.mumbleRatio < 0.15) {
      const boost = Math.round(5 * mult.bonusMult);
      confDelta += boost;
      events.push({ type: "up", text: `Clear, steady voice projection (+${boost} Confidence)` });
    }

    if (audioStats.longSilenceCount >= 2) {
      const cut = Math.round(4 * mult.penaltyMult);
      compDelta -= cut;
      events.push({ type: "down", text: `Long awkward pauses (${audioStats.longSilenceCount}x) (-${cut} Composure)` });
    }
  } else {
    // Text/Demo fallback inference if user typed or ran a quick simulation
    if (fillers.count >= 3 || hedges >= 2) {
      const cut = Math.round(5 * mult.penaltyMult);
      confDelta -= cut;
      events.push({ type: "down", text: `Hesitant phrasing / verbal crutches (-${cut} Confidence)` });
    }
  }

  // 2. Filler Words Penalty
  if (fillers.count >= 2) {
    const cut = Math.min(10, Math.round(fillers.count * 2 * mult.penaltyMult));
    confDelta -= cut;
    events.push({
      type: "down",
      text: `${fillers.count} filler words (${fillers.words.slice(0, 3).join(", ")}) (-${cut} Confidence)`
    });
  } else if (wordCount >= 20 && fillers.count === 0 && hedges === 0) {
    const boost = Math.round(4 * mult.bonusMult);
    confDelta += boost;
    events.push({ type: "up", text: `Zero filler words & decisive tone (+${boost} Confidence)` });
  }

  // 3. Speaking Pace (only meaningful if mic used or timed)
  if (audioStats && audioStats.usedMic && wordCount >= 12) {
    if (wpm > 185) {
      const cut = Math.round(3 * mult.penaltyMult);
      compDelta -= cut;
      events.push({ type: "down", text: `Speaking too fast (${wpm} WPM — sounds rushed) (-${cut} Composure)` });
    } else if (wpm >= 105 && wpm <= 165) {
      const boost = Math.round(3 * mult.bonusMult);
      compDelta += boost;
      events.push({ type: "up", text: `Ideal panel pace (${wpm} WPM) (+${boost} Composure)` });
    }
  }

  // 4. Wrong Answer / Bluff / Red-Flag Trap Check (English + Localized traps)
  const combinedTraps = [
    ...(question.wrongTraps || []),
    ...(langPack?.wrongTraps || []),
    ...(language === "hi-mix" && hiPack ? hiPack.wrongTraps || [] : []),
    ...(!langPack && hiPack ? hiPack.wrongTraps || [] : []),
    ...(!langPack && bnPack ? bnPack.wrongTraps || [] : [])
  ];
  let trappedReason = null;
  for (const trap of combinedTraps) {
    if (trap.pattern.test(clean)) {
      trappedReason = trap.reason;
      break;
    }
  }

  if (trappedReason) {
    const cut = Math.round(12 * mult.penaltyMult);
    accDelta -= cut;
    compDelta -= Math.round(4 * mult.penaltyMult);
    events.push({ type: "down", text: `Wrong / Red-flag answer: ${trappedReason} (-${cut} Accuracy)` });
  }

  // 5. Keyword / Concept Coverage (supports English, Hindi, Hinglish, Bengali & mixed answers)
  const lower = clean.toLowerCase();
  const combinedKeywords = [...new Set([
    ...(question.keywords || []),
    ...(langPack?.keywords || []),
    ...(hiPack?.keywords || []),
    ...(bnPack?.keywords || [])
  ])];
  const matchedKeywords = combinedKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  const keywordHits = matchedKeywords.length;

  if (!trappedReason) {
    if (keywordHits >= 3 && wordCount >= 22) {
      const boost = Math.round(9 * mult.bonusMult);
      accDelta += boost;
      compDelta += Math.round(4 * mult.bonusMult);
      events.push({
        type: "up",
        text: `Strong role concepts hit (${matchedKeywords.slice(0, 3).join(", ")}) (+${boost} Accuracy)`
      });
    } else if (keywordHits >= 1 && wordCount >= 15) {
      const boost = Math.round(4 * mult.bonusMult);
      accDelta += boost;
      events.push({ type: "up", text: `Relevant point touched (${matchedKeywords[0]}) (+${boost} Accuracy)` });
    } else if (wordCount < 12) {
      const cut = Math.round(6 * mult.penaltyMult);
      accDelta -= cut;
      compDelta -= 3;
      events.push({ type: "down", text: `Answer too brief/incomplete (${wordCount} words) (-${cut} Accuracy)` });
    } else {
      const cut = Math.round(4 * mult.penaltyMult);
      accDelta -= cut;
      events.push({ type: "down", text: `Missed core ${role.name.split(" ")[0]} rubric concepts (-${cut} Accuracy)` });
    }
  }

  // Honest "I don't know" composure protection on IAS anti-bluff question
  if (
    role.id === "ias" &&
    !trappedReason &&
    (/(not sure|don't know|do not know|won't guess|verify|nahi pata|yaad nahi)/i.test(clean) ||
      /(नहीं पता|याद नहीं|जानी ना|জানি না|নিশ্চিত নই)/.test(clean)) &&
    question.id === "i2"
  ) {
    compDelta += 6;
    events.push({ type: "up", text: "Honest refusal to bluff under pressure (+6 Composure)" });
  }

  // Weighted total delta
  const totalDelta = Math.round(confDelta * 0.35 + accDelta * 0.4 + compDelta * 0.25);

  // Craft realistic persona reaction in active language
  let reactionTone = "neutral";
  let reactionText = "";
  const weakFollowUp = langPack?.followUpOnWeak || question.followUpOnWeak;

  if (trappedReason) {
    reactionTone = "negative";
    if (language === "hi-IN") {
      reactionText = `${actor}: "रुकिए—${trappedReason} असली पैनल में यह जवाब आपका राउंड बिगाड़ सकता है।"`;
    } else if (language === "bn-IN") {
      reactionText = `${actor}: "দাঁড়ান—${trappedReason} আসল বোর্ডে এই উত্তরে নম্বর কাটা যাবে।"`;
    } else {
      reactionText = `${actor}: "Hold on—${trappedReason} On a real panel, that answer costs you the round."`;
    }
  } else if (totalDelta >= 4) {
    reactionTone = "positive";
    if (language === "hi-IN") {
      reactionText = `${actor}: "बहुत बढ़िया आत्मविश्वास और सटीक संरचना। आपने दबाव में संतुलन बनाए रखा।"`;
    } else if (language === "bn-IN") {
      reactionText = `${actor}: "চমৎকার আত্মবিশ্বাস ও স্পষ্ট উত্তর। চাপের মধ্যেও আপনি দারুণ সামলেছেন।"`;
    } else {
      reactionText = `${actor}: "Good composure and crisp structure. You held your ground—let's raise the bar."`;
    }
  } else if (totalDelta <= -2) {
    reactionTone = "negative";
    reactionText = `${actor}: "${weakFollowUp}"`;
  } else {
    reactionTone = "neutral";
    if (language === "hi-IN") {
      reactionText = `${actor}: "शुरुआत ठीक है, लेकिन अगले प्रश्न में और सटीक तथ्य रखें।"`;
    } else if (language === "bn-IN") {
      reactionText = `${actor}: "শুরুটা ঠিক আছে, তবে পরের প্রশ্নে আরও নির্দিষ্ট তথ্য দিন।"`;
    } else {
      reactionText = `${actor}: "Acceptable start, though I want sharper specifics next."`;
    }
  }

  const isRight = !trappedReason && accDelta > 0 && totalDelta >= 0;
  const localMumble = audioStats?.usedMic && (audioStats.mumbleRatio > 0.35 || audioStats.avgRms < 0.028);
  const isConfident = !localMumble && confDelta >= 0 && fillers.count <= 2 && wordCount >= 12;
  const confidenceVerdict = localMumble
    ? "Mumbling / Low Energy"
    : fillers.count >= 3
    ? "Hesitant (Too Many Fillers)"
    : isConfident
    ? "Confident & Clear"
    : "Needs Stronger Projection";

  return {
    confDelta,
    accDelta,
    compDelta,
    totalDelta,
    isRight,
    isConfident,
    confidenceVerdict,
    fillers,
    wpm,
    wordCount,
    trappedReason,
    matchedKeywords,
    events,
    reactionTone,
    reactionText,
    coachingNote: question.idealFramework
  };
}

const LANG_NAMES = {
  "en-IN": "English (India)",
  "hi-IN": "Hindi (Devanagari)",
  "hi-mix": "Bilingual Hinglish (Hindi + English)",
  "bn-IN": "Bengali (Bangla)",
  "ta-IN": "Tamil or English-Tamil mix",
  "mr-IN": "Marathi or English-Marathi mix",
  "te-IN": "Telugu or English-Telugu mix"
};

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = String(reader.result || "");
      const comma = res.indexOf(",");
      resolve(comma >= 0 ? res.slice(comma + 1) : res);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function extractInteractionText(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text;
  }
  if (Array.isArray(data?.outputs) && data.outputs.length > 0) {
    const last = data.outputs[data.outputs.length - 1];
    if (typeof last?.text === "string") return last.text;
  }
  if (Array.isArray(data?.steps)) {
    for (let i = data.steps.length - 1; i >= 0; i--) {
      const step = data.steps[i];
      if (step?.type === "model_output" && Array.isArray(step.content)) {
        const textPart = step.content.find((c) => c?.type === "text" && c.text);
        if (textPart) return textPart.text;
      }
    }
  }
  const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return typeof candidateText === "string" ? candidateText : null;
}

function isLocalBackendHost() {
  if (typeof window === "undefined") return false;
  if (!window.location.protocol.startsWith("http")) return false;
  const host = window.location.hostname || "";
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

async function callGeminiInteractions({ apiKey, payload }) {
  // Use local server proxy when running server.py locally; direct HTTPS fetch on GitHub Pages / static hosts / file://
  if (isLocalBackendHost() || apiKey === "__SERVER__") {
    const proxyRes = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey, payload })
    });
    if (proxyRes.ok) return proxyRes.json();
    const errText = await proxyRes.text().catch(() => "");
    throw new Error(errText || `Gemini proxy error (${proxyRes.status})`);
  }

  const directRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Api-Revision": "2026-05-20"
      },
      body: JSON.stringify(payload)
    }
  );
  if (!directRes.ok) {
    const errText = await directRes.text().catch(() => "");
    throw new Error(errText || `Gemini API error (${directRes.status})`);
  }
  return directRes.json();
}

export async function testGeminiApiKey(apiKey) {
  if (!apiKey) throw new Error("Please enter a Gemini API key.");
  const data = await callGeminiInteractions({
    apiKey,
    payload: {
      model: "gemini-3.8-flash",
      input: "Reply with exactly OK.",
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: { status: { type: "string" } },
          required: ["status"]
        }
      }
    }
  });
  const text = extractInteractionText(data);
  if (!text) throw new Error("Empty response from Gemini API.");
  return true;
}

/**
 * Real-time mid-answer reaction while candidate is still speaking.
 */
export async function checkLiveReactionWithGemini({
  apiKey,
  role,
  speakerName,
  question,
  partialText,
  audioStats,
  language = "en-IN"
}) {
  if (!apiKey || !partialText || partialText.trim().split(/\s+/).length < 6) return null;
  const actor = speakerName || role.interviewerName;
  const langName = LANG_NAMES[language] || "English (India)";

  const payload = {
    model: "gemini-3.8-flash",
    input: [
      `You are ${actor} (${role.interviewerTitle}) listening live to a candidate mid-answer in ${langName}.`,
      `Question: ${question.prompt}`,
      `Partial answer so far: "${partialText.trim()}"`,
      `Live mic telemetry: avgRms=${(audioStats?.avgRms || 0).toFixed(3)}, mumbleRatio=${(audioStats?.mumbleRatio || 0).toFixed(2)}.`,
      `Assess right now in 1 short cue whether the candidate currently sounds confident or hesitant/off-track.`
    ].join("\n"),
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          emotion: { type: "string", enum: ["listening", "impressed", "skeptical", "stern"] },
          isConfidentSoFar: { type: "boolean" },
          liveCue: { type: "string" }
        },
        required: ["emotion", "isConfidentSoFar", "liveCue"]
      }
    }
  };

  try {
    const data = await callGeminiInteractions({ apiKey, payload });
    const raw = extractInteractionText(data);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const INTENSITY_TONE_GUIDANCE = {
  warmup: "Be warm, encouraging, and patient like a supportive senior mentor, while still asking genuine interview questions.",
  standard: "Sound like a real, attentive Indian interview panelist—natural, composed, courteous, probing gently when answers are vague.",
  pressure: "Sound like a sharp, realistic senior Indian interview panelist—polite yet firm, direct, skeptical of bluffing or vague buzzwords."
};

/**
 * Generate a fresh, natural, conversational opening question tailored to the candidate.
 */
export async function generateOpeningQuestionWithGemini({
  apiKey,
  role,
  speakerName,
  focusNote = "",
  intensity = "standard",
  language = "en-IN",
  candidateId = "Candidate"
}) {
  if (!apiKey) return null;
  const actor = speakerName || role.interviewerName;
  const langName = LANG_NAMES[language] || "English (India)";
  const toneGuide = INTENSITY_TONE_GUIDANCE[intensity] || INTENSITY_TONE_GUIDANCE.standard;

  const prompt = [
    `You are ${actor} (${role.interviewerTitle}) starting a LIVE, one-on-one or panel interview in ${langName}.`,
    `Track: ${role.name} (${role.tag}).`,
    focusNote ? `Candidate's stated focus/role: ${focusNote}.` : "No extra focus specified.",
    `Candidate ID/label: ${candidateId}.`,
    `Tone: ${toneGuide}`,
    `Write a completely NATURAL, human-sounding opening greeting + first interview question spoken directly to the applicant across the table.`,
    `Make it feel like a REAL interview room—no textbook headings, no numbering, no robotic phrases.`,
    `Keep it concise (2-3 natural spoken sentences) so it sounds great read aloud by a voice actor.`,
    `Language rules: write in natural ${langName}. For Hinglish, mix Hindi and English naturally as Indian interviewers actually speak. For Bengali, use natural formal-conversational Bangla (আপনি).`,
    `Return strict JSON.`
  ].join("\n");

  const payload = {
    model: "gemini-3.8-flash",
    input: prompt,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          greetingAndQuestion: { type: "string" },
          questionType: { type: "string" },
          cue: { type: "string" },
          idealFramework: { type: "string" }
        },
        required: ["greetingAndQuestion", "questionType", "cue", "idealFramework"]
      }
    }
  };

  try {
    const data = await callGeminiInteractions({ apiKey, payload });
    const raw = extractInteractionText(data);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.greetingAndQuestion?.trim()) return null;
    return {
      id: `live_q0_${Date.now()}`,
      type: (parsed.questionType || "OPENING").toUpperCase().slice(0, 28),
      prompt: parsed.greetingAndQuestion.trim(),
      cue: parsed.cue || "Real-time AI interviewer listening for natural confidence and clarity.",
      idealFramework: parsed.idealFramework || "Start calmly with a clear, structured, honest response.",
      followUpOnWeak: "Could you give me a more specific, real-world example?",
      keywords: [],
      wrongTraps: [],
      sims: {},
      isLiveGenerated: true
    };
  } catch {
    return null;
  }
}

/**
 * Full Gemini AI Panel Head judge: listens to actual voice audio + transcript,
 * detects spoken intent (answer / repeat / clarify / pass), decides authentic marks,
 * reacts in natural spoken tone, AND generates the next real-time follow-up question.
 */
export async function evaluateWithOptionalGemini({
  apiKey,
  role,
  speakerName,
  question,
  answerText,
  audioBlob = null,
  audioStats = null,
  localResult,
  language = "en-IN",
  focusNote = "",
  intensity = "standard",
  recentHistory = [],
  nextSpeakerName = "",
  generateNextQuestion = false
}) {
  if (!apiKey) return localResult;
  const actor = speakerName || role.interviewerName;
  const nextActor = nextSpeakerName || actor;
  const langName = LANG_NAMES[language] || "English (India)";
  const toneGuide = INTENSITY_TONE_GUIDANCE[intensity] || INTENSITY_TONE_GUIDANCE.standard;

  const historyLines = recentHistory.slice(-4).map((t, i) =>
    `Turn ${i + 1} (${t.speakerName || actor}): Q="${(t.prompt || "").slice(0, 140)}" | A="${(t.answerText || "").slice(0, 160)}"`
  );

  const instructionText = [
    `You are the Panel Head / lead interviewer (${actor}, ${role.interviewerTitle}) conducting a LIVE, VOICE-ONLY, real-time Indian interview in ${langName}.`,
    `Track: ${role.name} (${role.tag}).`,
    focusNote ? `Candidate focus/target role: ${focusNote}.` : "",
    `Tone & Intensity: ${toneGuide}`,
    `Accept English, Hindi, Hinglish, Bengali, or regional languages naturally without penalizing language choice.`,
    historyLines.length ? `Recent conversation:\n${historyLines.join("\n")}` : "",
    `Current question asked: ${question.prompt}`,
    `Ideal rubric: ${question.idealFramework}`,
    answerText ? `Live speech caption: "${answerText}"` : "No browser speech caption—listen VERY carefully to the attached voice audio and transcribe exactly what the candidate said.",
    `Mic telemetry: usedMic=${Boolean(audioStats?.usedMic)}, avgRms=${(audioStats?.avgRms || 0).toFixed(3)}, mumbleRatio=${(audioStats?.mumbleRatio || 0).toFixed(2)}, longSilences=${audioStats?.longSilenceCount || 0}.`,
    `STEP 1 — DETECT SPOKEN INTENT (listen to the candidate's audio first!):`,
    `- "repeat": The candidate did not hear or understand and asks you to repeat (e.g., "can you repeat", "pardon", "sorry", "abar bolben", "আবার বলুন", "phir se boliye"). Set emotion="neutral", deltas=0, isRightAnswer=false, leave nextQuestion="", and write "reaction" naturally repeating the question clearly.`,
    `- "clarify": The candidate asks what the question means / wants clarification. Set emotion="neutral", deltas=0, isRightAnswer=false, leave nextQuestion="", and write "reaction" naturally reframing the question simply WITHOUT revealing the ideal answer.`,
    `- "pass": The candidate wants to pass/skip/move on (e.g., "pass", "skip", "I don't know, next question", "পাস", "ছেড়ে দিন", "agla sawal"). Set emotion="neutral", accuracyScoreDelta=-4, confidenceScoreDelta=0, composureScoreDelta=0, isRightAnswer=false, write "reaction" as a polite, realistic acknowledgment ("Alright, noted—we'll move on."), AND generate "nextQuestion" if allowed.`,
    `- "answer": A genuine attempt to answer. Judge BOTH substance AND vocal confidence (clarity, hesitation, energy, bluffing) STRICTLY like a real Panel Head deciding marks! React directly to what they actually said in natural spoken ${langName} (1-2 sentences, authentic human interviewer intensity — no robotic scoring language).`,
    generateNextQuestion
      ? [
          `STEP 2 — FOR "answer" OR "pass", generate the NEXT real-time spoken question asked by ${nextActor} in ${langName}.`,
          `Make it feel like a REAL unscripted interview conversation! If the answer was weak, vague, or evasive, push back or probe deeper on the exact point they just mentioned. If strong, acknowledge briefly and pivot to a tougher real-world scenario relevant to ${focusNote || role.name}.`,
          `Never repeat a previous question. Write "nextQuestion" in natural spoken phrasing (1-2 sentences, no numbering).`
        ].join(" ")
      : `Leave "nextQuestion" as an empty string because this is the final turn.`,
    `Return strict JSON matching the schema.`
  ].filter(Boolean).join("\n");

  const inputParts = [{ type: "text", text: instructionText }];
  if (audioBlob && audioBlob.size > 500) {
    try {
      const b64 = await blobToBase64(audioBlob);
      const rawMime = (audioBlob.type || "audio/webm").split(";")[0].trim();
      const mime = rawMime === "audio/x-wav" ? "audio/wav" : rawMime;
      inputParts.push({ type: "audio", data: b64, mime_type: mime });
    } catch {
      // Continue with text if audio conversion fails
    }
  }

  const schemaProps = {
    intent: { type: "string", enum: ["answer", "repeat", "clarify", "pass"] },
    transcript: { type: "string" },
    isConfident: { type: "boolean" },
    confidenceVerdict: {
      type: "string",
      enum: ["Confident & Clear", "Hesitant / Nervous", "Mumbling / Low Energy", "Overconfident Bluff", "Passed Question", "Clarification Request"]
    },
    confidenceScoreDelta: { type: "integer" },
    accuracyScoreDelta: { type: "integer" },
    composureScoreDelta: { type: "integer" },
    isRightAnswer: { type: "boolean" },
    emotion: { type: "string", enum: ["impressed", "stern", "skeptical", "neutral"] },
    reaction: { type: "string" },
    coachingNote: { type: "string" }
  };
  const requiredFields = [
    "intent",
    "isConfident",
    "confidenceVerdict",
    "confidenceScoreDelta",
    "accuracyScoreDelta",
    "composureScoreDelta",
    "isRightAnswer",
    "emotion",
    "reaction",
    "coachingNote"
  ];
  if (generateNextQuestion) {
    schemaProps.nextQuestion = { type: "string" };
    schemaProps.nextQuestionType = { type: "string" };
    schemaProps.nextQuestionCue = { type: "string" };
    schemaProps.nextIdealFramework = { type: "string" };
    requiredFields.push("nextQuestion", "nextQuestionType", "nextQuestionCue", "nextIdealFramework");
  }

  const payload = {
    model: "gemini-3.8-flash",
    input: inputParts.length === 1 ? instructionText : inputParts,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: schemaProps,
        required: requiredFields
      }
    }
  };

  try {
    const data = await callGeminiInteractions({ apiKey, payload });
    const raw = extractInteractionText(data);
    if (!raw) return localResult;
    const parsed = JSON.parse(raw);
    const intent = ["answer", "repeat", "clarify", "pass"].includes(parsed.intent) ? parsed.intent : "answer";

    const clampDelta = (val, limit) => Math.max(-limit, Math.min(limit, Number(val) || 0));
    const confDelta = intent === "repeat" || intent === "clarify" ? 0 : clampDelta(parsed.confidenceScoreDelta, 15);
    const accDelta = intent === "repeat" || intent === "clarify" ? 0 : clampDelta(parsed.accuracyScoreDelta, 15);
    const compDelta = intent === "repeat" || intent === "clarify" ? 0 : clampDelta(parsed.composureScoreDelta, 10);
    const totalDelta = intent === "repeat" || intent === "clarify"
      ? 0
      : Math.round(confDelta * 0.35 + accDelta * 0.4 + compDelta * 0.25);

    const reactionTone =
      parsed.emotion === "impressed"
        ? "positive"
        : parsed.emotion === "stern" || parsed.emotion === "skeptical"
        ? "negative"
        : "neutral";

    const nextQuestionObj =
      generateNextQuestion &&
      (intent === "answer" || intent === "pass") &&
      parsed.nextQuestion &&
      parsed.nextQuestion.trim().length > 10
        ? {
            id: `live_q_${Date.now()}`,
            type: (parsed.nextQuestionType || "LIVE FOLLOW-UP").toUpperCase().slice(0, 28),
            prompt: parsed.nextQuestion.trim(),
            cue: parsed.nextQuestionCue || "Live follow-up based on your previous response.",
            idealFramework: parsed.nextIdealFramework || "Answer calmly, directly, and back claims with a concrete example.",
            followUpOnWeak: "Be more specific—walk me through how you would handle that step by step.",
            keywords: [],
            wrongTraps: [],
            sims: {},
            isLiveGenerated: true
          }
        : null;

    if (intent === "repeat" || intent === "clarify") {
      return {
        ...localResult,
        intent,
        transcript: parsed.transcript || answerText,
        confDelta: 0,
        accDelta: 0,
        compDelta: 0,
        totalDelta: 0,
        isRight: false,
        reactionTone: "neutral",
        aiEmotion: "neutral",
        reactionText: parsed.reaction ? `${actor}: "${parsed.reaction}"` : localResult.reactionText,
        spokenText: parsed.reaction || question.prompt,
        events: [
          {
            type: "neutral",
            text: intent === "repeat" ? "Panel Head repeated the question" : "Panel Head clarified the question"
          }
        ],
        nextQuestionObj: null,
        usedGemini: true
      };
    }

    const events = intent === "pass"
      ? [{ type: "down", text: `Panel Head noted: Question passed (${accDelta} Accuracy)` }]
      : [
          {
            type: parsed.isConfident ? "up" : "down",
            text: `Panel Head • Confidence: ${parsed.confidenceVerdict} (${confDelta >= 0 ? "+" : ""}${confDelta})`
          },
          {
            type: parsed.isRightAnswer ? "up" : "down",
            text: `Panel Head • Accuracy: ${parsed.isRightAnswer ? "Strong / Accurate" : "Weak / Incomplete"} (${accDelta >= 0 ? "+" : ""}${accDelta})`
          }
        ];
    if (parsed.coachingNote) {
      events.push({ type: "neutral", text: `Panel Note: ${parsed.coachingNote}` });
    }

    return {
      ...localResult,
      intent,
      transcript: parsed.transcript || answerText,
      confDelta,
      accDelta,
      compDelta,
      totalDelta,
      isRight: intent === "answer" && Boolean(parsed.isRightAnswer),
      isConfident: Boolean(parsed.isConfident),
      confidenceVerdict: intent === "pass"
        ? "Passed Question"
        : parsed.confidenceVerdict || (parsed.isConfident ? "Confident & Clear" : "Hesitant / Nervous"),
      aiEmotion: parsed.emotion,
      events,
      reactionTone,
      reactionText: parsed.reaction ? `${actor}: "${parsed.reaction}"` : localResult.reactionText,
      coachingNote: parsed.coachingNote || localResult.coachingNote,
      nextQuestionObj,
      usedGemini: true
    };
  } catch (err) {
    return {
      ...localResult,
      intent: "answer",
      geminiError: err?.message || "Gemini call failed — used local rubric fallback."
    };
  }
}
