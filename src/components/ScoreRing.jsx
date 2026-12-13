import React from 'react';
import { scoreTone } from '../utils/score';

export default function ScoreRing({ score, size = 'md' }) {
  const hasScore = typeof score === 'number';
  return (
    <div
      className={`score-ring score-ring-${size} tone-${hasScore ? scoreTone(score) : 'none'}`}
      style={{ '--p': hasScore ? score * 10 : 0 }}
      role="img"
      aria-label={hasScore ? `Score ${score} out of 10` : 'Not scored yet'}
    >
      <div className="score-ring-value">
        <strong>{hasScore ? score : '–'}</strong>
        <span>/10</span>
      </div>
    </div>
  );
}
