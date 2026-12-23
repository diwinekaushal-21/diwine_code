// Vega Rey's voice, using the browser's built-in speech (no audio files, no external service).
// Browsers only let a page speak after the visitor has clicked something, so it speaks when
// SOUND is on (that click counts) or from the "Say hello" button.

import { sceneState } from "./store";

export const GREETING =
  "Hey, I'm Vega Rey, your AI business partner. Tell me your goal and your budget. " +
  "I'll plan the work, bring in the right team, and report back.";

/** a clear English voice: a male voice where the browser has one, otherwise the first English one */
function pickVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith("en"));
  const prefer = ["Google UK English Male", "Microsoft Guy", "Microsoft David", "Daniel", "Alex"];
  for (const name of prefer) {
    const v = voices.find((x) => x.name.includes(name));
    if (v) return v;
  }
  return voices[0] ?? null;
}

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Vega Rey says hello. The robot's mouth lights up for as long as it speaks. */
export function speak(text = GREETING) {
  if (!canSpeak()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = pickVoice();
  if (voice) u.voice = voice;
  // a little lower and steadier than normal: calm, slightly synthetic
  u.pitch = 0.75;
  u.rate = 0.96;
  u.volume = 0.9;
  u.onstart = () => (sceneState.speaking = true);
  u.onend = u.onerror = () => (sceneState.speaking = false);
  synth.speak(u);
}

export function stopSpeaking() {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
  sceneState.speaking = false;
}
