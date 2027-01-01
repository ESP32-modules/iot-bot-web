import type { Lang } from "./types";

/** Remember the last spoken line so returning to the pet tab can replay it
 *  when mobile browsers suspend speech synthesis on tab/page switches. */
let lastLine = "";
let lastLang: Lang = "vi";

export function rememberSpeech(text: string, lang: Lang): void {
  if (text) { lastLine = text; lastLang = lang; }
}

export function getLastSpeech(): { text: string; lang: Lang } {
  return { text: lastLine, lang: lastLang };
}
