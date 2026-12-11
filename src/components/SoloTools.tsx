import { useEffect, useState } from 'react';
import { useInvestigation } from '../lib/store';
import { elapsed } from '../lib/timers';
import { HuntTools } from './HuntTools';

const TEN_MINUTES = 10 * 60 * 1000;

/** Hunt counter and smudge timer for playing without a Squad room. */
export function SoloTools() {
  const inv = useInvestigation();
  const [now, setNow] = useState(() => Date.now());
  const smudgeRunning = inv.smudgeAt !== null && inv.smudgeStop === null;
  const huntRecent = inv.lastHuntAt !== null && now - inv.lastHuntAt < TEN_MINUTES;
  const ticking = smudgeRunning || huntRecent;

  useEffect(() => {
    if (!ticking) return;
    const first = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [ticking]);

  return (
    <HuntTools
      hunts={inv.hunts}
      sinceHunt={huntRecent ? elapsed(inv.lastHuntAt, null, now) : null}
      smudgeSecs={elapsed(inv.smudgeAt, inv.smudgeStop, now)}
      smudgeRunning={smudgeRunning}
      onHunt={() => inv.hunt(1)}
      onUnhunt={() => inv.hunt(-1)}
      onSmudgeStart={() => inv.smudge('start')}
      onSmudgeStop={() => inv.smudge('stop')}
      onSmudgeClear={() => inv.smudge('clear')}
    />
  );
}
