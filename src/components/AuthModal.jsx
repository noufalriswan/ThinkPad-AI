import React from 'react';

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
  handleAuth
}) {
  if (!show) return null;

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Close modal">&times;</button>
        
        <div className="auth-modal-header">
          <h2>{isLoginView ? 'Welcome Back' : 'Create Account'}</h2>
          <p>{isLoginView ? 'Enter your credentials to access your saved decks' : 'Sign up to start building AI flashcard decks'}</p>
        </div>

        {authError && <div className="auth-error-banner">⚠️ {authError}</div>}

        <form onSubmit={handleAuth} className="auth-form">
          <div className="auth-input-group">
            <label>Email Address</label>
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className="auth-input"
            />
          </div>

          <div className="auth-input-group">
            <label>Password</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className="auth-input"
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            {isLoginView ? 'Sign In' : 'Register Account'}
          </button>
        </form>

        <div className="auth-switch-footer">
          <span>{isLoginView ? "Don't have an account?" : "Already have an account?"}</span>
          <button 
            type="button" 
            className="auth-switch-link"
            onClick={() => setIsLoginView(!isLoginView)}
          >
            {isLoginView ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}