import React, { useEffect } from 'react';

export default function AuthModal({
  show,
  onClose,
  isLoginView,
  setIsLoginView,
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  authError,
  handleAuth,
}) {
  // Close on Escape
  useEffect(() => {
    if (!show) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          &times;
        </button>

        <div className="modal-head">
          <img className="brand-mark" src="/favicon.svg" alt="" />
          <h2 id="auth-title">{isLoginView ? 'Welcome back' : 'Create your account'}</h2>
          <p>
            {isLoginView
              ? 'Sign in to access your saved practice sessions.'
              : 'Save mock interviews and track your progress.'}
          </p>
        </div>

        {authError && <div className="alert alert-error">{authError}</div>}

        <form onSubmit={handleAuth} className="form">
          <div className="field">
            <label className="label" htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              required
              autoFocus
              autoComplete="email"
              placeholder="name@example.com"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className="input"
            />
          </div>

          <div className="field">
            <label className="label" htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              required
              autoComplete={isLoginView ? 'current-password' : 'new-password'}
              placeholder="••••••••"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className="input"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg btn-block">
            {isLoginView ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p className="modal-foot">
          {isLoginView ? "Don't have an account? " : 'Already have an account? '}
          <button type="button" className="link" onClick={() => setIsLoginView(!isLoginView)}>
            {isLoginView ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}
