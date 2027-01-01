import { fetchMusic, musicTrackUrl } from "./hub-api";

let audio: HTMLAudioElement | null = null;

export function stopSong(): void {
  if (!audio) return;
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
  audio = null;
}

/** Play one track from the bot's music library (Hub/SD card). Resolves when playback ends. */
export async function playOneSong(uuid: string): Promise<boolean> {
  stopSong();
  try {
  const { tracks } = await fetchMusic(uuid || "demo");
  if (!tracks.length) return false;
  const track = tracks[0];
  const el = new Audio(musicTrackUrl(uuid || "demo", track.name));
    audio = el;
    await el.play();
    el.onended = () => { if (audio === el) audio = null; };
    return true;
  } catch {
    stopSong();
    return false;
  }
}
