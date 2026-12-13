import React from 'react';
import ScoreRing from './ScoreRing';

export default function FeedbackPanel({ evaluation }) {
  if (!evaluation) return null;

  const { score, feedback, strengths = [], improvements = [], modelAnswer } = evaluation;

  return (
    <section className="feedback" aria-live="polite">
      <div className="feedback-top">
        <ScoreRing score={score} />
        <div>
          <span className="eyebrow">Coach feedback</span>
          <p className="feedback-text">{feedback}</p>
        </div>
      </div>

      {(strengths.length > 0 || improvements.length > 0) && (
        <div className="feedback-grid">
          {strengths.length > 0 && (
            <div className="list-card list-success">
              <h3>What worked</h3>
              <ul>
                {strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {improvements.length > 0 && (
            <div className="list-card list-warning">
              <h3>How to improve</h3>
              <ul>
                {improvements.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {modelAnswer && (
        <details className="model-answer">
          <summary>See an example strong answer</summary>
          <p>{modelAnswer}</p>
        </details>
      )}
    </section>
  );
}
