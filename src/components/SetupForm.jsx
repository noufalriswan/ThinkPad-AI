import React from 'react';

const LEVELS = ['Intern', 'Junior', 'Mid-level', 'Senior', 'Lead / Manager'];
const TYPES = ['Mixed', 'Technical', 'Behavioral', 'Situational'];
const POPULAR_ROLES = ['Frontend Developer', 'Backend Developer', 'Data Analyst', 'Product Manager', 'UX Designer'];

const STEPS = [
  ['Pick a role', 'Tell the coach which job you are targeting'],
  ['Answer questions', 'Type or speak, just like the real thing'],
  ['Get scored', 'Instant feedback and example answers'],
];

export default function SetupForm({ setup, setSetup, onGenerate, loading }) {
  const update = (field) => (e) => setSetup((s) => ({ ...s, [field]: e.target.value }));

  return (
    <div className="setup">
      <ol className="steps">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="step">
            <span className="step-num">{i + 1}</span>
            <div>
              <strong>{title}</strong>
              <span>{text}</span>
            </div>
          </li>
        ))}
      </ol>

      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onGenerate();
        }}
      >
        <div className="field">
          <label className="label" htmlFor="role">
            Job role <span className="req">*</span>
          </label>
          <input
            id="role"
            className="input"
            placeholder="e.g. Frontend Developer"
            value={setup.role}
            onChange={update('role')}
            maxLength={120}
            autoComplete="off"
          />
          <div className="chips">
            <span className="field-hint">Popular:</span>
            {POPULAR_ROLES.map((r) => (
              <button
                key={r}
                type="button"
                className={`chip ${setup.role === r ? 'is-active' : ''}`}
                onClick={() => setSetup((s) => ({ ...s, role: r }))}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label className="label" htmlFor="level">Experience level</label>
            <select id="level" className="select" value={setup.level} onChange={update('level')}>
              {LEVELS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="type">Question type</label>
            <select id="type" className="select" value={setup.type} onChange={update('type')}>
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="count">Questions</label>
            <select id="count" className="select" value={setup.count} onChange={update('count')}>
              {[3, 5, 7, 10].map((n) => (
                <option key={n} value={n}>
                  {n} questions
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="jd">
            Job description <span className="optional">Optional</span>
          </label>
          <textarea
            id="jd"
            className="textarea"
            rows={6}
            placeholder="Paste the job posting here..."
            value={setup.jobDescription}
            onChange={update('jobDescription')}
            maxLength={6000}
          />
          <span className="field-hint">Adding the job posting gives you questions tailored to that exact role.</span>
        </div>

        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" /> Preparing your interview…
            </>
          ) : (
            'Start mock interview →'
          )}
        </button>
      </form>
    </div>
  );
}
