// What the smudge and hunt timers mean. Shared by the solo journal and Squad rooms.
// Smudging blocks hunts for 90s (Demon 60s, Spirit 180s).
// After a hunt ends, no ghost can hunt again for 25s (Demon 20s).

export function clock(secs: number) {
  const s = Math.max(0, Math.floor(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** What the time between the smudge and the next hunt tells you. */
export function smudgeVerdict(secs: number, stopped: boolean) {
  if (!stopped) {
    if (secs < 60) return 'Waiting… a hunt now would be odd for any ghost.';
    if (secs < 90) return 'A hunt before 1:30 means Demon (or a Mimic copying one).';
    if (secs < 180) return 'Past 1:30. A hunt before 3:00 rules out Spirit.';
    return 'Past 3:00 with no hunt. Spirit is possible.';
  }
  const t = clock(secs);
  if (secs < 90) return `Hunted ${t} after the smudge: Demon (or a Mimic copying one).`;
  if (secs < 180) return `Hunted ${t} after the smudge: not a Spirit, and not proof of Demon.`;
  return `Stopped at ${t}: no hunt for 3 minutes leans Spirit.`;
}

/** Elapsed seconds between two timestamps (ms), or null if the timer never started. */
export function elapsed(startedAt: number | null, stoppedAt: number | null, now: number) {
  if (startedAt === null) return null;
  return Math.max(0, Math.floor(((stoppedAt ?? now) - startedAt) / 1000));
}
