const COMMON_PATTERNS = [
  'password',
  '123456',
  '12345678',
  'qwerty',
  'letmein',
  'admin',
  'welcome',
  'iloveyou',
];

/**
 * Evaluates password strength strictly inside the browser.
 * Never transmits or persists the input password.
 *
 * @param {string} password
 * @returns {{
 *   strength: 'Weak' | 'Medium' | 'Strong' | null,
 *   score: number,
 *   checks: {
 *     length: boolean,
 *     uppercase: boolean,
 *     lowercase: boolean,
 *     number: boolean,
 *     special: boolean
 *   },
 *   suggestions: string[]
 * }}
 */
export function evaluatePasswordStrength(password) {
  if (!password) {
    return {
      strength: null,
      score: 0,
      checks: {
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false,
      },
      suggestions: [],
    };
  }

  const checks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const criteriaMet = Object.values(checks).filter(Boolean).length;
  const lower = password.toLowerCase();
  const hasCommonPattern = COMMON_PATTERNS.some((pattern) => lower.includes(pattern));
  const hasRepeatedChars = /(.)\1{3,}/.test(password);

  const suggestions = [];

  if (!checks.length) {
    suggestions.push('Use at least 8 characters (12 or more characters is ideal).');
  } else if (password.length < 12) {
    suggestions.push('Increase length to 12+ characters for stronger resistance against brute-force attacks.');
  }

  if (!checks.uppercase) {
    suggestions.push('Add uppercase letters (A–Z).');
  }
  if (!checks.lowercase) {
    suggestions.push('Add lowercase letters (a–z).');
  }
  if (!checks.number) {
    suggestions.push('Include at least one number (0–9).');
  }
  if (!checks.special) {
    suggestions.push('Include at least one special character (e.g., !@#$%^&*).');
  }
  if (hasCommonPattern || hasRepeatedChars) {
    suggestions.push('Avoid common words, predictable patterns, or repeated characters.');
  }

  let strength;
  let score;

  if (!checks.length || criteriaMet <= 2 || hasCommonPattern) {
    strength = 'Weak';
    score = 1;
  } else if ((criteriaMet === 5 && password.length >= 10 && !hasRepeatedChars) || (criteriaMet >= 4 && password.length >= 12 && !hasRepeatedChars)) {
    strength = 'Strong';
    score = 3;
  } else {
    strength = 'Medium';
    score = 2;
  }

  return {
    strength,
    score,
    checks,
    suggestions,
  };
}
