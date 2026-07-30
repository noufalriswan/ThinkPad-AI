import React from 'react';

export default function StudyCard({
  flashcards,
  currentIndex,
  setCurrentIndex,
  isFlipped,
  setIsFlipped,
}) {
  if (flashcards.length === 0) return null;

  const currentCard = flashcards[currentIndex];

  return (
    <div>
      <div className="flip-card-stage" onClick={() => setIsFlipped(!isFlipped)}>
        <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
          <div className="flip-card-front">
            <span style={{ color: '#a5b4fc', fontSize: '0.75rem', fontWeight: 'bold' }}>
              QUESTION
            </span>
            <p style={{ fontSize: '1.05rem', fontWeight: '600', marginTop: '12px' }}>
              {currentCard?.question}
            </p>
          </div>
          <div className="flip-card-back">
            <span style={{ color: '#c084fc', fontSize: '0.75rem', fontWeight: 'bold' }}>
              ANSWER
            </span>
            <p style={{ fontSize: '1.05rem', fontWeight: '600', marginTop: '12px' }}>
              {currentCard?.answer}
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', alignItems: 'center' }}>
        <button className="page-btn"
          onClick={() =>
            setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length)
          }
        >
          ← Prev
        </button>
        <span>
          {currentIndex + 1} / {flashcards.length}
        </span>
        <button className="page-btn" onClick={() => setCurrentIndex((prev) => (prev + 1) % flashcards.length)}>
          Next →
        </button>
      </div>
    </div>
  );
}