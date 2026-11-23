/*
 * Browser-side alert helpers for customers waiting in the queue. Every helper
 * degrades silently when the browser does not support or has blocked it.
 */

/** Plays a short three-note chime. Browsers may block audio until the user has interacted with the page. */
export function playChime(): void {
  try {
    const AudioContextConstructor =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextConstructor) {
      return;
    }

    const context = new AudioContextConstructor();
    const start = context.currentTime;

    [660, 880, 1100].forEach((frequency, index) => {
      const noteStart = start + index * 0.18;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.2, noteStart + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.5);

      oscillator.connect(gain).connect(context.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteStart + 0.5);
    });

    window.setTimeout(() => void context.close(), 1500);
  } catch {
    // The visual alert still shows, so a blocked sound is not an error.
  }
}

export function vibrateDevice(pattern: number[]): void {
  navigator.vibrate?.(pattern);
}

/** Shows a system notification when the user has granted permission. */
export function showSystemNotification(title: string, body: string, tag: string): void {
  if (typeof Notification === "undefined" || Notification.permission !== "granted") {
    return;
  }
  new Notification(title, { body, tag });
}
