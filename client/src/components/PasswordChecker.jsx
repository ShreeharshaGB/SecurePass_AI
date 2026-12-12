import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { evaluatePasswordStrength } from '../utils/passwordStrength';

const CHECK_LABELS = [
  { key: 'length', label: 'At least 8 characters' },
  { key: 'uppercase', label: 'Uppercase letter (A–Z)' },
  { key: 'lowercase', label: 'Lowercase letter (a–z)' },
  { key: 'number', label: 'Number (0–9)' },
  { key: 'special', label: 'Special character (!@#$...)' },
];

const STRENGTH_STYLES = {
  Weak: {
    badge: 'bg-red-500/15 text-red-300 border-red-500/30',
    bar: 'bg-red-500',
    segments: 1,
  },
  Medium: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    bar: 'bg-amber-500',
    segments: 2,
  },
  Strong: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    bar: 'bg-emerald-500',
    segments: 3,
  },
};

export default function PasswordChecker() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const result = useMemo(() => evaluatePasswordStrength(password), [password]);
  const activeStyle = result.strength ? STRENGTH_STYLES[result.strength] : null;

  return (
    <section
      aria-label="Password Strength Checker"
      className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 shadow-lg shadow-black/30"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Password Strength Checker</h2>
            <p className="text-xs text-slate-400">
              Instant local evaluation inside your browser
            </p>
          </div>
        </div>
      </div>

      {/* Password input */}
      <div className="mt-5">
        <label htmlFor="password-input" className="mb-2 block text-sm font-medium text-slate-300">
          Enter a password to test
        </label>
        <div className="relative flex items-center">
          <input
            id="password-input"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type a password..."
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-4 pr-20 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <div className="absolute right-2 flex items-center gap-1">
            {password && (
              <button
                type="button"
                onClick={() => setPassword('')}
                className="rounded-lg px-2 py-1 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Strength indicator */}
      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Strength Rating
          </span>
          {result.strength ? (
            <span
              data-testid="strength-badge"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${activeStyle.badge}`}
            >
              {result.strength === 'Strong' ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5" />
              )}
              {result.strength}
            </span>
          ) : (
            <span className="text-xs text-slate-500">Waiting for input</span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2" aria-hidden="true">
          {[1, 2, 3].map((segment) => {
            const filled = activeStyle && segment <= activeStyle.segments;
            return (
              <div
                key={segment}
                className={`h-2 rounded-full transition-colors ${
                  filled ? activeStyle.bar : 'bg-slate-800'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Criteria checklist */}
      <div className="mt-5">
        <h3 className="mb-2.5 text-xs font-medium uppercase tracking-wider text-slate-400">
          Security Criteria
        </h3>
        <ul className="space-y-2">
          {CHECK_LABELS.map(({ key, label }) => {
            const passed = result.checks[key];
            return (
              <li
                key={key}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm ${
                  passed
                    ? 'border-emerald-500/25 bg-emerald-500/5 text-emerald-200'
                    : 'border-slate-800 bg-slate-950/50 text-slate-400'
                }`}
              >
                {passed ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-slate-600" />
                )}
                <span>{label}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Improvement suggestions */}
      {password && result.suggestions.length > 0 && (
        <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Suggestions to Improve
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-300">
            {result.suggestions.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {password && result.strength === 'Strong' && result.suggestions.length === 0 && (
        <div className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-xs leading-relaxed text-emerald-200">
          Great job! This password meets all length and complexity checks. Remember to use a unique
          password for every account and enable two-factor authentication (2FA).
        </div>
      )}

      {/* Privacy assurance */}
      <div className="mt-auto pt-5">
        <p className="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs text-slate-400">
          <span className="font-medium text-blue-400">100% Client-Side:</span> Your password is
          checked entirely in your browser and is never sent to Gemini, the backend, or stored.
        </p>
      </div>
    </section>
  );
}
