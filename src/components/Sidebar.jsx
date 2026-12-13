import React from 'react';
import { scoreTone } from '../utils/score';

export default function Sidebar({ token, sessions, activeId, onSelectSession, onDeleteSession, onSignIn }) {
  const scored = sessions.filter((s) => typeof s.averageScore === 'number');
  const overall = scored.length
    ? Math.round((scored.reduce((sum, s) => sum + s.averageScore, 0) / scored.length) * 10) / 10
    : null;

  return (
    <aside className="sidebar">
      <div className="sidebar-head">
        <h2>Practice history</h2>
        {token && <span className="badge">{sessions.length}</span>}
      </div>

      {overall !== null && (
        <div className="stat-card">
          <span>Overall average</span>
          <strong className={`tone-text tone-${scoreTone(overall)}`}>
            {overall}
            <small>/10</small>
          </strong>
        </div>
      )}

      {!token ? (
        <div className="empty">
          <span className="empty-icon">🔒</span>
          <p>Sign in to save sessions and track your progress over time.</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSignIn}>
            Sign in
          </button>
        </div>
      ) : sessions.length === 0 ? (
        <div className="empty">
          <span className="empty-icon">🗂️</span>
          <p>No saved sessions yet. Finish a mock interview and hit “Save session”.</p>
        </div>
      ) : (
        <div className="session-list">
          {sessions.map((s) => {
            const answered = s.questions.filter((q) => q.evaluation?.score !== undefined).length;
            return (
              <div
                key={s._id}
                role="button"
                tabIndex={0}
                className={`session ${s._id === activeId ? 'is-active' : ''}`}
                onClick={() => onSelectSession(s)}
                onKeyDown={(e) => e.key === 'Enter' && onSelectSession(s)}
              >
                <div className="session-body">
                  <span className="session-title">{s.title}</span>
                  <span className="session-meta">
                    {answered}/{s.questions.length} answered ·{' '}
                    {new Date(s.updatedAt || s.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                {typeof s.averageScore === 'number' && (
                  <span className={`badge tone-${scoreTone(s.averageScore)}`}>{s.averageScore}</span>
                )}
                <button
                  type="button"
                  className="btn-icon"
                  aria-label={`Delete ${s.title}`}
                  onClick={(e) => onDeleteSession(s._id, e)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}
