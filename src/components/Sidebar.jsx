import React from 'react';

export default function Sidebar({
  token,
  savedDecks,
  onSelectDeck,
  onDeleteDeck,
}) {
  return (
    <div className="sidebar-card">
      <h3 style={{ marginTop: 0 }}>📂 My Private Decks ({savedDecks.length})</h3>

      {!token ? (
        <p style={{ color: '#6b7280', fontSize: '0.88rem' }}>
          Sign in to view your saved flashcard collections.
        </p>
      ) : savedDecks.length === 0 ? (
        <p style={{ color: '#6b7280', fontSize: '0.88rem' }}>No saved decks yet.</p>
      ) : (
        savedDecks.map((deck) => (
          <div
            key={deck._id}
            style={{
              background: 'rgba(31, 41, 55, 0.5)',
              padding: '12px',
              borderRadius: '10px',
              marginTop: '8px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              cursor: 'pointer',
            }}
            onClick={() => onSelectDeck(deck.cards)}
          >
            <div>
              <strong>{deck.title}</strong>
              <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                {deck.cards.length} cards
              </div>
            </div>
            <button
              onClick={(e) => onDeleteDeck(deck._id, e)}
              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
            >
              🗑️
            </button>
          </div>
        ))
      )}
    </div>
  );
}