import { Lock } from 'lucide-react';
import ChatAssistant from './components/ChatAssistant';
import PasswordChecker from './components/PasswordChecker';

function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M12 20.5s6.5-3.25 6.5-8.5V6L12 3.5 5.5 6v6c0 5.25 6.5 8.5 6.5 8.5z"
        fill="#EEF5F1"
        stroke="#2F6B4F"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m9.5 12.2 1.75 1.75L14.75 10"
        stroke="#2F6B4F"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C1917]">
      {/* 1. HEADER */}
      <header className="sticky top-0 z-20 border-b border-stone-200/90 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a
            href="#ai-assistant"
            className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-[#1C1917] hover:text-[#2F6B4F] transition-colors"
          >
            <BrandMark />
            <span>SecurePass AI</span>
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
            <a
              href="#ai-assistant"
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 hover:text-[#2F6B4F] transition-colors"
            >
              AI Assistant
            </a>
            <a
              href="#password-checker"
              className="rounded-md px-2.5 py-1.5 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-[#2F6B4F] transition-colors"
            >
              Password Checker
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* 2. AI ASSISTANT (Primary Focus) */}
        <section
          id="ai-assistant"
          aria-label="AI Assistant"
          className="bg-dot-subtle"
        >
          <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
            <ChatAssistant />
          </div>
        </section>

        {/* REFINED SECTION DIVIDER */}
        <div className="relative bg-[#F5F4F0]/60">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-stone-200" />
          </div>
          <div className="relative mx-auto flex max-w-3xl justify-center px-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 text-[11px] font-medium tracking-wide text-stone-500 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <Lock className="h-3 w-3 text-[#2F6B4F]" strokeWidth={1.8} />
              Browser-Only Tool
            </span>
          </div>
        </div>

        {/* 3. PASSWORD CHECKER */}
        <section
          id="password-checker"
          aria-label="Password Checker"
          className="bg-[#F5F4F0]/60"
        >
          <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
            <PasswordChecker />
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-3xl flex-col gap-1.5 px-4 py-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            SecurePass AI &middot; AI Mini Project (BCS515B) &middot; Shreeharsha (USN: 4SU24CS089)
          </p>
          <p>
            Educational guidance only. Never share real passwords or recovery codes in chat.
          </p>
        </div>
      </footer>
    </div>
  );
}
