/**
 * Les sons du minuteur, synthétisés : pas de fichier à charger, donc rien qui
 * manque dans une salle sans réseau. Un navigateur ne laisse sonner une page
 * qu'après un geste : `unlockSound` est appelé par les boutons.
 */
let context: AudioContext | null = null;

export function unlockSound() {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume().catch(() => {});
  } catch {
    // Pas de Web Audio : le minuteur reste muet.
  }
}

function beep(frequency: number, at: number, duration: number) {
  if (!context || context.state !== "running") return;
  const start = context.currentTime + at;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.4, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

/** Les trois dernières secondes d'une étape. */
export function playTick() {
  beep(660, 0, 0.12);
}

/** La fin d'une étape. */
export function playStepEnd() {
  beep(880, 0, 0.18);
  beep(1175, 0.2, 0.35);
}
