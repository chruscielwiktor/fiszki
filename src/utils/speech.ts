import type { AccentType } from '../types/flashcard';

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakEnglishText(text: string, accent: AccentType): boolean {
  if (!isSpeechSupported() || !text.trim()) {
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = accent;
    utterance.rate = 0.94;
    utterance.pitch = 1.0;

    const voices = synth.getVoices();
    if (voices.length > 0) {
      const exactMatch = voices.find(
        (v) => v.lang.toLowerCase() === accent.toLowerCase()
      );
      const prefixMatch = voices.find((v) =>
        v.lang.toLowerCase().startsWith(accent.split('-')[0].toLowerCase())
      );
      const selectedVoice = exactMatch ?? prefixMatch;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
