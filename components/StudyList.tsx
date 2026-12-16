import type { Question } from '@/lib/types';
import SignImage from './SignImage';

/** Every question with its answer, collapsed. Gives readers a study sheet and gives the page real text. */
export default function StudyList({ questions, signNames }: { questions: Question[]; signNames?: Record<string, string> }) {
  return (
    <div className="study">
      {questions.map((q, i) => (
        <details key={q.id} id={q.id}>
          <summary>
            {i + 1}. {q.question}
            {q.sign && signNames?.[q.sign] ? <span className="muted"> ({signNames[q.sign]} sign)</span> : null}
          </summary>
          {q.sign && (
            <div className="q-sign">
              <SignImage id={q.sign} alt={signNames?.[q.sign] ?? 'Road sign'} size={90} />
            </div>
          )}
          <p className="ans" style={{ margin: '8px 0 4px' }}>Answer: {q.options[q.answer]}</p>
          <p style={{ margin: 0 }}>{q.explanation}</p>
        </details>
      ))}
    </div>
  );
}
