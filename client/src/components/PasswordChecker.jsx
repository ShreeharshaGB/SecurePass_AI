import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, Eye, EyeOff, KeyRound, Lightbulb, ShieldCheck } from 'lucide-react';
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
    labelClass: 'text-[#9F3A38]',
    badgeClass: 'border-[#E8C5C3] bg-[#FDF4F3] text-[#9F3A38]',
    barClass: 'bg-[#C25450]',
    width: 'w-1/3',
  },
  Medium: {
    labelClass: 'text-[#8F6014]',
    badgeClass: 'border-[#EAD8B1] bg-[#FDF8EE] text-[#8F6014]',
    barClass: 'bg-[#C48B28]',
    width: 'w-2/3',
  },
  Strong: {
    labelClass: 'text-[#2F6B4F]',
    badgeClass: 'border-[#CFE2D7] bg-[#EEF5F1] text-[#2F6B4F]',
    barClass: 'bg-[#2F6B4F]',
    width: 'w-full',
  },
};

export default function PasswordChecker() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const result = useMemo(() => evaluatePasswordStrength(password), [password]);
  const activeStyle = result.strength ? STRENGTH_STYLES[result.strength] : null;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F6B4F]">
            <KeyRound className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Password Strength Checker</span>
          </p>
          <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-[#1C1917] sm:text-2xl">
            Make your passwords stronger.
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            Test any password locally in your browser. Nothing is transmitted or stored.
          </p>
        </div>

        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#CFE2D7] bg-[#EEF5F1] px-3 py-1 text-xs font-medium text-[#25543E]">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
          100% client-side
        </span>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-[0_2px_10px_rgba(28,25,23,0.04)] sm:p-6">
        {/* Password input */}
        <div>
          <label
            htmlFor="password-input"
            className="mb-2 block text-xs font-medium uppercase tracking-wide text-stone-500"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <KeyRound
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-stone-400"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              id="password-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter a password to evaluate"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
              className="w-full rounded-lg border border-stone-300 bg-[#FAF9F6] py-2.5 pl-10 pr-24 text-sm text-[#1C1917] placeholder-stone-400 transition-colors focus:border-[#2F6B4F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/15"
            />
            <div className="absolute right-2 flex items-center gap-1">
              {password && (
                <button
                  type="button"
                  onClick={() => setPassword('')}
                  className="rounded-md px-2 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Strength indicator & progress bar */}
        <div className="mt-5 rounded-lg border border-stone-200/80 bg-[#FAF9F6] p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-stone-500">Strength rating</span>
            {activeStyle ? (
              <span
                data-testid="strength-badge"
                className={`rounded-md border px-2 py-0.5 font-semibold ${activeStyle.badgeClass}`}
              >
                {result.strength}
              </span>
            ) : (
              <span data-testid="strength-badge" className="font-medium text-stone-400">
                Enter a password
              </span>
            )}
          </div>
          <div
            className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-200/80"
            aria-hidden="true"
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                activeStyle ? `${activeStyle.width} ${activeStyle.barClass}` : 'w-0'
              }`}
            />
          </div>
        </div>

        {/* Security criteria */}
        <div className="mt-5 border-t border-stone-100 pt-5">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-stone-500">
            Security criteria
          </p>
          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {CHECK_LABELS.map(({ key, label }) => {
              const passed = result.checks[key];
              return (
                <li
                  key={key}
                  className={`flex items-center gap-2 text-sm ${
                    passed ? 'font-medium text-[#1C1917]' : 'text-stone-500'
                  }`}
                >
                  {passed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2F6B4F]" strokeWidth={1.85} />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-stone-300" strokeWidth={1.75} />
                  )}
                  <span>{label}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Improvement suggestions */}
        {password && result.suggestions.length > 0 && (
          <div className="mt-5 rounded-lg border border-stone-200 bg-[#FAF9F6] px-4 py-3.5">
            <p className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
              <Lightbulb className="h-3.5 w-3.5 text-[#2F6B4F]" strokeWidth={1.8} />
              <span>Suggestions to improve</span>
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-stone-600">
              {result.suggestions.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        )}

        {password && result.strength === 'Strong' && result.suggestions.length === 0 && (
          <div className="mt-5 rounded-lg border border-[#CFE2D7] bg-[#EEF5F1] px-4 py-3 text-xs leading-relaxed text-[#25543E]">
            Strong password. Use a unique password for every account and enable two-factor
            authentication (2FA).
          </div>
        )}
      </div>
    </div>
  );
}
