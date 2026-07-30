import React, { useState, useEffect } from 'react';
import AuthModal from './components/AuthModal';
import Sidebar from './components/Sidebar';
import StudyCard from './components/StudyCard';
import './index.css';

export default function Flashcard() {
  // Auth States
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('userEmail') || '');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginView, setIsLoginView] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Flashcard States
  const [text, setText] = useState('');
  const [flashcards, setFlashcards] = useState([]);
  const [deckTitle, setDeckTitle] = useState('');
  const [savedDecks, setSavedDecks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Interactive Deck States
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (token) {
      fetchDecks();
    } else {
      setSavedDecks([]);
    }
  }, [token]);

  const fetchDecks = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/decks', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSavedDecks(data.decks || []);
      }
    } catch (err) {
      console.error('Fetch decks error:', err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isLoginView ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      localStorage.setItem('token', data.token);
      localStorage.setItem('userEmail', data.email);
      setToken(data.token);
      setUserEmail(data.email);
      setShowAuthModal(false);
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    setToken('');
    setUserEmail('');
    setSavedDecks([]);
  };

  const handleGenerate = async () => {
    if (!text.trim()) {
      setErrorMsg('Please paste study notes first!');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setFlashcards([]);
    setCurrentIndex(0);
    setIsFlipped(false);

    try {
      const res = await fetch('http://localhost:5000/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();
      if (Array.isArray(data.flashcards) && data.flashcards.length > 0) {
        setFlashcards(data.flashcards);
      } else {
        setErrorMsg('No flashcards generated.');
      }
    } catch (err) {
      setErrorMsg('Failed to connect to generator server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDeck = async () => {
    if (!token) {
      setShowAuthModal(true);
      return;
    }

    if (flashcards.length === 0) return;
    setSaving(true);

    try {
      const title = deckTitle.trim() || `Deck #${savedDecks.length + 1}`;
      const res = await fetch('http://localhost:5000/api/decks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, cards: flashcards }),
      });

      if (res.ok) {
        setDeckTitle('');
        fetchDecks();
      }
    } catch (err) {
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDeck = async (id, e) => {
    e.stopPropagation();
    try {
      await fetch(`http://localhost:5000/api/decks/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchDecks();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  return (
    <div className="app-container">
      <div className="bg-aurora"></div>
      <div className="bg-blob bg-blob-1"></div>
      <div className="bg-blob bg-blob-2"></div>
      <div className="bg-blob bg-blob-3"></div>

      {/* Header Bar */}
      <header className="header-bar glass-morphism">
        <div className="brand-wrapper">
          <h2>ThinkPad <span className="gradient-text">AI</span></h2>
        </div>
        {token ? (
          <div className="user-profile-badge">
            <span className="user-email-text">👤 {userEmail}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <button className="auth-btn" onClick={() => setShowAuthModal(true)}>
            Sign In / Register
          </button>
        )}
      </header>
      <div className="content-layout">
        <Sidebar
          token={token}
          savedDecks={savedDecks}
          onSelectDeck={(cards) => {
            setFlashcards(cards);
            setCurrentIndex(0);
            setIsFlipped(false);
          }}
          onDeleteDeck={handleDeleteDeck}
        />

        <main className="main-workspace">
          <div className="main-card glass-morphism">
            <div className="workspace-header">
              <h3>Generator Workspace</h3>
              <p>Paste notes below to instantly convert raw materials into intelligent study flashcards.</p>
            </div>

            <textarea
              className="custom-textarea glass-input"
              placeholder="Paste study notes here to generate flashcards..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <button className="generate-btn" onClick={handleGenerate} disabled={loading}>
              {loading ? (
                <span className="btn-loading-wrapper">
                  <span className="spinner"></span> Generating AI Cards...
                </span>
              ) : (
                '✨ Generate Flashcards'
              )}
            </button>

            <div className="save-bar">
              <input
                type="text"
                className="save-input glass-input"
                placeholder="Deck Name (e.g. Python Basics)..."
                value={deckTitle}
                onChange={(e) => setDeckTitle(e.target.value)}
              />
              <button
                className="save-btn"
                onClick={handleSaveDeck}
                disabled={saving || flashcards.length === 0}
              >
                {saving ? 'Saving...' : '💾 Save Deck'}
              </button>
            </div>

            {errorMsg && (
              <div className="error-banner glass-alert">
                ⚠️ {errorMsg}
              </div>
            )}

            <div className="study-container-wrapper">
              <div className="study-title-bar">
                <h4>Interactive Study Mode</h4>
                <span className="card-count-pill">
                  {flashcards.length > 0 ? `Card ${currentIndex + 1} of ${flashcards.length}` : '0 Cards'}
                </span>
              </div>
              <StudyCard
                flashcards={flashcards}
                currentIndex={currentIndex}
                setCurrentIndex={setCurrentIndex}
                isFlipped={isFlipped}
                setIsFlipped={setIsFlipped}
              />
            </div>
          </div>
        </main>
      </div>

      <AuthModal
        show={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        isLoginView={isLoginView}
        setIsLoginView={setIsLoginView}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        authError={authError}
        handleAuth={handleAuth}
      />
    </div>
  );
}