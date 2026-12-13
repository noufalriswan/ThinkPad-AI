import React, { useEffect } from 'react';
import FeedbackPanel from './FeedbackPanel';
import useSpeechRecognition from '../hooks/useSpeechRecognition';

const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);

export default function QuestionPractice({
  questions,
  currentIndex,
  setCurrentIndex,
  onAnswerChange,
  onAppendAnswer,
  onEvaluate,
  evaluating,
  onFinish,
}) {
  const current = questions[currentIndex];
  const speech = useSpeechRecognition((text) => onAppendAnswer(currentIndex, text));
  const { stop } = speech;

  // Stop the mic when moving to another question
  useEffect(() => {
    stop();
  }, [currentIndex, stop]);

  if (!current) return null;

  const isLast = currentIndex === questions.length - 1;
  const answered = questions.filter((q) => q.evaluation).length;
  const category = current.category || 'General';

  return (
    <div className="practice">
      <div className="stepper">
        <div className="stepper-dots">
          {questions.map((q, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to question ${i + 1}`}
              className={`stepper-dot ${q.evaluation ? 'is-done' : ''} ${i === currentIndex ? 'is-active' : ''}`}
              onClick={() => setCurrentIndex(i)}
            />
          ))}
        </div>
        <span className="badge">
          {answered}/{questions.length} answered
        </span>
      </div>

      <article className="question-card" key={currentIndex}>
        <div className="question-meta">
          <span className="question-index">
            Question {currentIndex + 1} <span>of {questions.length}</span>
          </span>
          <span className={`tag tag-${category.toLowerCase()}`}>{category}</span>
        </div>
        <h2 className="question-text">{current.question}</h2>
      </article>

      <div className="answer">
        <label className="label" htmlFor="answer">
          Your answer
        </label>
        <div className={`answer-field ${speech.listening ? 'is-listening' : ''}`}>
          <textarea
            id="answer"
            className="textarea"
            placeholder="Answer as you would in the interview..."
            value={current.userAnswer + (speech.interim ? ` ${speech.interim}` : '')}
            onChange={(e) => onAnswerChange(currentIndex, e.target.value)}
            readOnly={speech.listening}
            maxLength={5000}
          />
          <div className="answer-footer">
            {speech.listening ? (
              <span className="listening">
                <span className="rec-dot" /> Listening…
              </span>
            ) : (
              <span>{countWords(current.userAnswer)} words</span>
            )}
            {category === 'Behavioral' && <span>Tip: use STAR (Situation, Task, Action, Result)</span>}
          </div>
        </div>

        <div className="answer-actions">
          {speech.supported && (
            <button
              type="button"
              className={`btn ${speech.listening ? 'btn-danger' : 'btn-secondary'}`}
              onClick={speech.listening ? speech.stop : speech.start}
            >
              {speech.listening ? (
                '■ Stop recording'
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="9" y="2" width="6" height="12" rx="3" />
                    <path d="M5 10a7 7 0 0 0 14 0M12 17v5" />
                  </svg>
                  Answer by voice
                </>
              )}
            </button>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              stop();
              onEvaluate(currentIndex);
            }}
            disabled={evaluating || !current.userAnswer.trim()}
          >
            {evaluating ? (
              <>
                <span className="spinner" /> Coach is reviewing…
              </>
            ) : current.evaluation ? (
              'Re-evaluate answer'
            ) : (
              'Get AI feedback'
            )}
          </button>
        </div>
        {!speech.supported && <span className="field-hint">Voice answers work in Chrome, Edge and Safari.</span>}
      </div>

      <FeedbackPanel key={`fb-${currentIndex}`} evaluation={current.evaluation} />

      <div className="pager">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((i) => i - 1)}
        >
          ← Previous
        </button>
        {isLast ? (
          <button type="button" className="btn btn-primary" onClick={onFinish}>
            See results →
          </button>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => setCurrentIndex((i) => i + 1)}>
            Next question →
          </button>
        )}
      </div>
    </div>
  );
}
