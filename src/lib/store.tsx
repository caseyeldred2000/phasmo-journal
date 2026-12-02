import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { EvidenceId } from '../data/evidence';
import { DIFFICULTIES, type Platform } from '../data/gear';
import type { HuntPace } from '../data/ghosts';
import type { Answers } from '../data/questions';
import { cycleMark, type Marks } from './filter';

type Investigation = {
  marks: Marks;
  difficultyId: string;
  pace: HuntPace | null;
  platform: Platform;
  answers: Answers;
};

type Ctx = Investigation & {
  shown: number;
  toggle: (id: EvidenceId) => void;
  setDifficulty: (id: string) => void;
  setPace: (p: HuntPace | null) => void;
  setPlatform: (p: Platform) => void;
  answer: (questionId: string, option: number | null) => void;
  reset: () => void;
};

const KEY = 'phasmo-journal/investigation/v1';
const START: Investigation = { marks: {}, difficultyId: 'professional', pace: null, platform: 'pc', answers: {} };

const InvestigationContext = createContext<Ctx | null>(null);

export function InvestigationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Investigation>(START);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          const saved = JSON.parse(raw);
          setState({ ...START, ...saved, answers: saved.answers ?? {} });
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  const value = useMemo<Ctx>(() => {
    const diff = DIFFICULTIES.find((d) => d.id === state.difficultyId) ?? DIFFICULTIES[2];
    return {
      ...state,
      shown: diff.evidenceShown,
      toggle: (id) => setState((s) => ({ ...s, marks: { ...s.marks, [id]: cycleMark(s.marks[id]) } })),
      setDifficulty: (id) => setState((s) => ({ ...s, difficultyId: id })),
      setPace: (pace) => setState((s) => ({ ...s, pace })),
      setPlatform: (platform) => setState((s) => ({ ...s, platform })),
      answer: (qid, option) =>
        setState((s) => {
          const answers = { ...s.answers };
          if (option === null) delete answers[qid];
          else answers[qid] = option;
          return { ...s, answers };
        }),
      reset: () => setState((s) => ({ ...START, difficultyId: s.difficultyId, platform: s.platform })),
    };
  }, [state]);

  return <InvestigationContext.Provider value={value}>{children}</InvestigationContext.Provider>;
}

export function useInvestigation() {
  const ctx = useContext(InvestigationContext);
  if (!ctx) throw new Error('useInvestigation must be used inside InvestigationProvider');
  return ctx;
}
