import { EvidenceBoard } from '../components/EvidenceBoard';
import { JournalPage, TextButton } from '../components/Journal';
import { SoloTools } from '../components/SoloTools';
import { useInvestigation } from '../lib/store';

export default function EvidenceScreen() {
  const inv = useInvestigation();
  return (
    <JournalPage title="Evidence" right={<TextButton label="New contract" onPress={inv.reset} />}>
      <EvidenceBoard
        marks={inv.marks}
        shown={inv.shown}
        difficultyId={inv.difficultyId}
        pace={inv.pace}
        onToggle={inv.toggle}
        onDifficulty={inv.setDifficulty}
        onPace={inv.setPace}
        answers={inv.answers}
        onAnswer={inv.answer}
        tools={<SoloTools />}
      />
    </JournalPage>
  );
}

export { ErrorBoundary } from '../components/ErrorPage';
