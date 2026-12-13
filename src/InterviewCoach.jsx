import React, { useState, useEffect, useCallback } from 'react';
import AuthModal from './components/AuthModal';
import Sidebar from './components/Sidebar';
import SetupForm from './components/SetupForm';
import QuestionPractice from './components/QuestionPractice';
import SessionSummary from './components/SessionSummary';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL;

const EMPTY_SETUP = { role: '', level: 'Mid-level', type: 'Mixed', count: 5, jobDescription: '' };

export default function InterviewCoach() {
  // Auth
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('userEmail') || '');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginView, setIsLoginView] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Interview
  const [view, setView] = useState('setup'); // setup | practice | summary
  const [setup, setSetup] = useState(EMPTY_SETUP);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const [savedSessions, setSavedSessions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');

  const authHeaders = useCallback(
    () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }),
    [token]
  );

  const fetchSessions = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/sessions`, { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSavedSessions(data.sessions || []);
      }
    } catch (err) {
      console.error('Fetch sessions error:', err);
    }
  }, [authHeaders]);

  useEffect(() => {
    if (token) fetchSessions();
    else setSavedSessions([]);
  }, [token, fetchSessions]);

  // ---------------- Auth ----------------
  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isLoginView ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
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
    setSavedSessions([]);
    setSessionId(null);
  };

  // ---------------- Interview flow ----------------
  const handleGenerate = async () => {
    if (!setup.role.trim()) {
      setErrorMsg('Please enter the job role you are preparing for.');
      return;
    }
    setLoading(true);
    setErrorMsg('');
    setNotice('');

    try {
      const res = await fetch(`${API_URL}/api/interview/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(setup),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate questions.');

      setQuestions(data.questions.map((q) => ({ ...q, userAnswer: '', evaluation: null })));
      setCurrentIndex(0);
      setSessionId(null);
      setView('practice');
      if (data.fallback) setNotice('The AI was busy, so these are common starter questions.');
    } catch (err) {
      setErrorMsg(err.message === 'Failed to fetch' ? 'Failed to connect to the server.' : err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateAnswer = (index, value) => {
    setQuestions((qs) => qs.map((q, i) => (i === index ? { ...q, userAnswer: value } : q)));
  };

  const appendAnswer = (index, text) => {
    if (!text) return;
    setQuestions((qs) =>
      qs.map((q, i) => (i === index ? { ...q, userAnswer: `${q.userAnswer} ${text}`.trim() } : q))
    );
  };

  const persistSession = async (qs, id = sessionId) => {
    const body = JSON.stringify({ ...setup, title: `${setup.role} (${setup.level})`, questions: qs });
    const res = await fetch(`${API_URL}/api/sessions${id ? `/${id}` : ''}`, {
      method: id ? 'PUT' : 'POST',
      headers: authHeaders(),
      body,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Save failed.');
    setSessionId(data.session._id);
    fetchSessions();
  };

  const handleEvaluate = async (index) => {
    const q = questions[index];
    setEvaluating(true);
    setErrorMsg('');
    try {
      const res = await fetch(`${API_URL}/api/interview/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: setup.role, level: setup.level, question: q.question, answer: q.userAnswer }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Evaluation failed.');

      const next = questions.map((item, i) => (i === index ? { ...item, evaluation: data.evaluation } : item));
      setQuestions(next);
      // Keep an already-saved session in sync automatically
      if (token && sessionId) persistSession(next).catch((err) => console.error('Autosave error:', err));
    } catch (err) {
      setErrorMsg(err.message === 'Failed to fetch' ? 'Failed to connect to the server.' : err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const handleSave = async () => {
    if (!token) {
      setShowAuthModal(true);
      return;
    }
    setSaving(true);
    setErrorMsg('');
    try {
      await persistSession(questions);
      setNotice('Session saved ✔');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSelectSession = (s) => {
    setSetup({ role: s.role, level: s.level, type: s.type, count: s.questions.length, jobDescription: s.jobDescription });
    setQuestions(s.questions.map((q) => ({ ...q, userAnswer: q.userAnswer || '', evaluation: q.evaluation?.score !== undefined ? q.evaluation : null })));
    setSessionId(s._id);
    setCurrentIndex(0);
    setErrorMsg('');
    setNotice('');
    setView(s.questions.every((q) => q.evaluation?.score !== undefined) ? 'summary' : 'practice');
  };

  const handleDeleteSession = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this practice session?')) return;
    try {
      await fetch(`${API_URL}/api/sessions/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (id === sessionId) setSessionId(null);
      fetchSessions();
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const handleRetry = () => {
    setQuestions((qs) => qs.map((q) => ({ ...q, userAnswer: '', evaluation: null })));
    setSessionId(null); // retry becomes a new session so progress can be compared
    setCurrentIndex(0);
    setNotice('');
    setView('practice');
  };

  const handleNew = () => {
    setQuestions([]);
    setSessionId(null);
    setSetup((s) => ({ ...EMPTY_SETUP, role: s.role, level: s.level }));
    setNotice('');
    setErrorMsg('');
    setView('setup');
  };

  const [eyebrow, title, subtitle] = {
    setup: [
      'Step 1 · Setup',
      'Start a mock interview',
      'Tell the coach which role you are preparing for. It writes realistic questions and grades your answers.',
    ],
    practice: [
      'Step 2 · Practice',
      setup.role,
      `${setup.level} · ${setup.type} questions. Answer by typing or speaking, then get instant feedback.`,
    ],
    summary: ['Step 3 · Results', setup.role, `${setup.level} · Click any question to review your answer.`],
  }[view];

  return (
    <div className="app">
      <div className="app-bg" aria-hidden="true" />

      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <img className="brand-mark" src="/favicon.svg" alt="" />
            <span className="brand-name">
              ThinkPad <span className="brand-accent">Interview Coach</span>
            </span>
          </div>
          {token ? (
            <div className="user-menu">
              <span className="avatar" aria-hidden="true">
                {userEmail.charAt(0).toUpperCase()}
              </span>
              <span className="user-email">{userEmail}</span>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => setShowAuthModal(true)}>
              Sign in
            </button>
          )}
        </div>
      </header>

      <div className="layout">
        <Sidebar
          token={token}
          sessions={savedSessions}
          activeId={sessionId}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
          onSignIn={() => setShowAuthModal(true)}
        />

        <main className="main">
          <section className="panel">
            <div className="panel-head">
              <div>
                <span className="eyebrow">{eyebrow}</span>
                <h1 className="panel-title">{title}</h1>
                <p className="panel-subtitle">{subtitle}</p>
              </div>
              {view !== 'setup' && (
                <div className="panel-actions">
                  <button className="btn btn-secondary btn-sm" onClick={handleNew}>
                    New interview
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                    {saving ? 'Saving…' : sessionId ? 'Saved ✓' : 'Save session'}
                  </button>
                </div>
              )}
            </div>

            {errorMsg && <div className="alert alert-error" role="alert">{errorMsg}</div>}
            {notice && <div className="alert alert-info">{notice}</div>}

            {view === 'setup' && (
              <SetupForm setup={setup} setSetup={setSetup} onGenerate={handleGenerate} loading={loading} />
            )}

            {view === 'practice' && (
              <QuestionPractice
                questions={questions}
                currentIndex={currentIndex}
                setCurrentIndex={setCurrentIndex}
                onAnswerChange={updateAnswer}
                onAppendAnswer={appendAnswer}
                onEvaluate={handleEvaluate}
                evaluating={evaluating}
                onFinish={() => setView('summary')}
              />
            )}

            {view === 'summary' && (
              <SessionSummary
                questions={questions}
                onJumpTo={(i) => {
                  setCurrentIndex(i);
                  setView('practice');
                }}
                onRetry={handleRetry}
                onNew={handleNew}
              />
            )}
          </section>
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
