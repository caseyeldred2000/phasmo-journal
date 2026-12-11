import { EvidenceBoard } from './EvidenceBoard';
import { JournalPage, TextButton } from './Journal';
import { SoloTools } from './SoloTools';
import { useInvestigation } from '../lib/store';

/** The solo evidence page: the app's home on iPhone, /journal on the website. */
export function EvidenceScreen() {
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
