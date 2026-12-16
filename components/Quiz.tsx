'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Question } from '@/lib/types';
import { formatTime, scoreTest, shuffle } from '@/lib/quiz';
import SignImage from './SignImage';

const KEYS = ['A', 'B', 'C', 'D'];
const SECTION_LABEL: Record<string, string> = { signs: 'Road signs', rules: 'Rules of the road', route: 'This route' };

interface Props {
  questions: Question[];
  mode: 'practice' | 'mock';
  /** Optional countdown for mock tests, in minutes. The real G1 test has no time limit. */
  timeLimitMinutes?: number;
  title: string;
}

export default function Quiz({ questions: initial, mode, timeLimitMinutes = 30, title }: Props) {
  const [questions, setQuestions] = useState<Question[]>(initial);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const [timerOn, setTimerOn] = useState(mode === 'mock');
  const [secondsLeft, setSecondsLeft] = useState(timeLimitMinutes * 60);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const q = questions[index];
  const chosen = q ? answers[q.id] : undefined;
  const isRevealed = q ? Boolean(revealed[q.id]) : false;
  const answeredCount = Object.keys(answers).length;
  const practiceCorrect = useMemo(
    () => questions.filter((x) => revealed[x.id] && answers[x.id] === x.answer).length,
    [questions, answers, revealed],
  );
  const practiceSeen = Object.keys(revealed).length;

  const finish = useCallback(() => {
    setFinished(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (mode !== 'mock' || !timerOn || finished) return;
    if (secondsLeft <= 0) {
      finish();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [mode, timerOn, finished, secondsLeft, finish]);

  const choose = useCallback(
    (i: number) => {
      if (!q || finished) return;
      if (mode === 'practice' && revealed[q.id]) return;
      setAnswers((a) => ({ ...a, [q.id]: i }));
      if (mode === 'practice') setRevealed((r) => ({ ...r, [q.id]: true }));
    },
    [q, finished, mode, revealed],
  );

  const next = useCallback(() => {
    if (index < questions.length - 1) setIndex((n) => n + 1);
    else if (mode === 'practice') finish();
  }, [index, questions.length, mode, finish]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (finished || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      const k = e.key.toUpperCase();
      const n = ['1', '2', '3', '4'].indexOf(k) >= 0 ? Number(k) - 1 : KEYS.indexOf(k);
      if (n >= 0 && q && n < q.options.length) choose(n);
      else if (e.key === 'Enter' && (mode === 'mock' ? chosen !== undefined : isRevealed)) next();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choose, next, finished, q, mode, chosen, isRevealed]);

  function restart(reshuffle: boolean) {
    if (reshuffle) setQuestions(shuffle(initial, Math.floor(Math.random() * 1e9)));
    setIndex(0);
    setAnswers({});
    setRevealed({});
    setFinished(false);
    setConfirmSubmit(false);
    setSecondsLeft(timeLimitMinutes * 60);
  }

  if (!q) return null;

  if (finished) {
    const result = scoreTest(
      mode === 'practice' ? questions.filter((x) => revealed[x.id]) : questions,
      answers,
    );
    return (
      <div className="quiz" data-testid="quiz-results">
        <h2 style={{ marginTop: 0 }}>{mode === 'mock' ? 'Your mock test result' : 'Practice complete'}</h2>
        <div className={`result-big ${result.passed ? 'pass' : 'fail'}`}>
          {result.correct} / {result.total} ({result.percent}%)
        </div>
        {mode === 'mock' && (
          <p>
            {result.passed
              ? 'Pass. You reached 80% or better in every section.'
              : 'Not a pass yet. You need 80% or better in each section. Review the questions below and try again.'}
          </p>
        )}
        <div className="section-scores">
          {result.sections.map((s) => (
            <div key={s.section}>
              <span>{SECTION_LABEL[s.section] ?? s.section}</span>
              <strong className={s.passed ? 'pass' : 'fail'}>
                {s.correct}/{s.total} ({s.percent}%)
              </strong>
            </div>
          ))}
        </div>
        <div className="btn-row">
          <button className="btn" onClick={() => restart(true)}>Try again (new order)</button>
          <button className="btn secondary" onClick={() => restart(false)}>Retry same order</button>
        </div>
        {result.wrong.length > 0 && (
          <>
            <h3>Review: {result.wrong.length} to go over</h3>
            {result.wrong.map((w) => (
              <div className="review-item" key={w.id}>
                {w.sign && (
                  <div className="q-sign">
                    <SignImage id={w.sign} alt="Road sign from this question" size={90} />
                  </div>
                )}
                <p style={{ fontWeight: 600, margin: '0 0 6px' }}>{w.question}</p>
                {answers[w.id] !== undefined ? (
                  <p className="fail small" style={{ margin: 0 }}>Your answer: {w.options[answers[w.id]]}</p>
                ) : (
                  <p className="fail small" style={{ margin: 0 }}>Not answered</p>
                )}
                <p className="pass small" style={{ margin: '2px 0 6px' }}>Correct: {w.options[w.answer]}</p>
                <p className="small" style={{ margin: 0 }}>{w.explanation}</p>
              </div>
            ))}
          </>
        )}
      </div>
    );
  }

  const progress = ((index + 1) / questions.length) * 100;

  return (
    <div className="quiz" data-testid="quiz" aria-label={title}>
      <div className="quiz-top">
        <span>
          Question {index + 1} of {questions.length}
          {q.section && <> · {SECTION_LABEL[q.section]}</>}
        </span>
        {mode === 'practice' ? (
          <span>
            Score: {practiceCorrect}/{practiceSeen}
          </span>
        ) : (
          <span>
            {timerOn ? (
              <span className={`timer${secondsLeft < 120 ? ' low' : ''}`} aria-live="off">
                {formatTime(secondsLeft)}
              </span>
            ) : (
              'No timer'
            )}{' '}
            <button className="btn secondary" style={{ padding: '4px 10px', fontSize: '0.85rem' }} onClick={() => setTimerOn((v) => !v)}>
              {timerOn ? 'Turn timer off' : 'Turn timer on'}
            </button>
          </span>
        )}
      </div>
      <div className="progress" aria-hidden="true">
        <div style={{ width: `${progress}%` }} />
      </div>

      {q.sign && (
        <div className="q-sign">
          <SignImage id={q.sign} alt="Road sign for this question" />
        </div>
      )}
      <p className="q-text" id={`q-${q.id}`}>{q.question}</p>
      <ul className="options" role="list" aria-labelledby={`q-${q.id}`}>
        {q.options.map((opt, i) => {
          let cls = 'option';
          if (mode === 'practice' && isRevealed) {
            if (i === q.answer) cls += ' correct';
            else if (i === chosen) cls += ' wrong';
          } else if (i === chosen) cls += ' chosen';
          return (
            <li key={i}>
              <button
                type="button"
                className={cls}
                onClick={() => choose(i)}
                disabled={mode === 'practice' && isRevealed}
                aria-pressed={i === chosen}
                data-option={i}
              >
                <span className="key">{KEYS[i]}</span>
                <span>{opt}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {mode === 'practice' && isRevealed && (
        <div className={`feedback ${chosen === q.answer ? 'ok' : 'bad'}`} role="status" data-testid="feedback">
          <strong>{chosen === q.answer ? 'Correct' : `Not quite. The answer is ${KEYS[q.answer]}.`}</strong>
          {q.explanation}{' '}
          <a href={q.sourceUrl} target="_blank" rel="noopener" className="small">Handbook source</a>
        </div>
      )}

      <div className="btn-row">
        {mode === 'mock' && (
          <button className="btn secondary" onClick={() => setIndex((n) => Math.max(0, n - 1))} disabled={index === 0}>
            Back
          </button>
        )}
        {mode === 'practice' ? (
          <>
            <button className="btn" onClick={next} disabled={!isRevealed} data-testid="next">
              {index < questions.length - 1 ? 'Next question' : 'See my score'}
            </button>
            {practiceSeen > 0 && (
              <button className="btn secondary" onClick={finish}>Finish now</button>
            )}
          </>
        ) : (
          <>
            {index < questions.length - 1 ? (
              <button className="btn" onClick={next} data-testid="next">Next</button>
            ) : null}
            <button
              className={index === questions.length - 1 || confirmSubmit ? 'btn' : 'btn secondary'}
              onClick={() => {
                if (answeredCount < questions.length && !confirmSubmit) {
                  setConfirmSubmit(true);
                  return;
                }
                finish();
              }}
              data-testid="submit"
            >
              {confirmSubmit && answeredCount < questions.length
                ? `${questions.length - answeredCount} unanswered. Submit anyway?`
                : `Submit test (${answeredCount}/${questions.length} answered)`}
            </button>
          </>
        )}
      </div>
      <p className="muted small" style={{ marginBottom: 0 }}>Tip: press 1 to 4 (or A to D) to answer and Enter to continue.</p>
    </div>
  );
}
