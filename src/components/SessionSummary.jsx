import React from 'react';
import ScoreRing from './ScoreRing';
import { scoreTone } from '../utils/score';

export default function SessionSummary({ questions, onJumpTo, onRetry, onNew }) {
  const scores = questions.filter((q) => q.evaluation).map((q) => q.evaluation.score);
  const average = scores.length
    ? Math.round((scores.reduce((sum, s) => sum + s, 0) / scores.length) * 10) / 10
    : null;

  const verdict =
    average === null
      ? ['No answers scored yet', 'Answer a few questions to see how you are doing.']
      : average >= 8
        ? ['Interview ready', 'Strong, well-structured answers. Keep it up!']
        : average >= 5
          ? ['Solid foundation', 'Polish your weaker answers using the coach tips, then try again.']
          : ['Keep practicing', 'Review the example answers and retry these questions.'];

  return (
    <div className="summary">
      <div className="summary-hero">
        <ScoreRing score={average} size="lg" />
        <div>
          <span className="eyebrow">Average score</span>
          <h2>{verdict[0]}</h2>
          <p>{verdict[1]}</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <span>Answered</span>
          <strong>
            {scores.length}/{questions.length}
          </strong>
        </div>
        <div className="stat">
          <span>Best</span>
          <strong className={scores.length ? `tone-text tone-${scoreTone(Math.max(...scores))}` : ''}>
            {scores.length ? Math.max(...scores) : '–'}
          </strong>
        </div>
        <div className="stat">
          <span>Lowest</span>
          <strong className={scores.length ? `tone-text tone-${scoreTone(Math.min(...scores))}` : ''}>
            {scores.length ? Math.min(...scores) : '–'}
          </strong>
        </div>
      </div>

      <div className="result-list">
        {questions.map((q, i) => (
          <button key={i} type="button" className="result-item" onClick={() => onJumpTo(i)}>
            <span className="result-num">{i + 1}</span>
            <span className="result-q">{q.question}</span>
            {q.evaluation ? (
              <span className={`badge tone-${scoreTone(q.evaluation.score)}`}>{q.evaluation.score}/10</span>
            ) : (
              <span className="badge tone-none">Skipped</span>
            )}
          </button>
        ))}
      </div>

      <div className="pager">
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          Retry these questions
        </button>
        <button type="button" className="btn btn-primary" onClick={onNew}>
          New interview →
        </button>
      </div>
    </div>
  );
}
