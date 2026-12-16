import { useEffect, useRef, useState } from 'react';
import { ArrowUp, MessageSquare, RotateCcw, ShieldCheck, Square } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  'How do I create a strong, memorable password?',
  'Why is two-factor authentication (2FA) important?',
  'Are password managers safe to use?',
  'What unsafe password habits should I avoid?',
];

const INITIAL_MESSAGE = {
  role: 'model',
  text: 'Ask me about creating strong passphrases, setting up two-factor authentication, choosing a password manager, or avoiding unsafe credential habits.',
};

function SecurityGuideIllustration() {
  return (
    <svg
      width="88"
      height="68"
      viewBox="0 0 88 68"
      fill="none"
      aria-hidden="true"
      className="hidden shrink-0 sm:block"
    >
      {/* Subtle card frame */}
      <rect
        x="8"
        y="10"
        width="54"
        height="42"
        rx="6"
        fill="#FFFFFF"
        stroke="#D6D3D1"
        strokeWidth="1.4"
      />
      {/* Password dots row */}
      <circle cx="19" cy="24" r="2.2" fill="#2F6B4F" />
      <circle cx="27" cy="24" r="2.2" fill="#2F6B4F" />
      <circle cx="35" cy="24" r="2.2" fill="#2F6B4F" />
      <circle cx="43" cy="24" r="2.2" fill="#A8A29E" />
      {/* Text lines */}
      <line x1="17" y1="34" x2="46" y2="34" stroke="#E7E5E4" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="17" y1="41" x2="36" y2="41" stroke="#E7E5E4" strokeWidth="2.5" strokeLinecap="round" />
      {/* Overlapping shield badge */}
      <path
        d="M66 20L53 25.2v10.2c0 8.5 5.5 15.8 13 18.6 7.5-2.8 13-10.1 13-18.6V25.2L66 20z"
        fill="#EEF5F1"
        stroke="#2F6B4F"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M61.2 35.8l3.3 3.3 6.5-6.6"
        stroke="#2F6B4F"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function renderFormattedText(text) {
  if (!text) return null;
  const lines = text.split('\n');
  return lines.map((line, index) => {
    const trimmed = line.trim();
    const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
    const content = isBullet ? trimmed.slice(2) : line;

    const parts = content.split(/(\*\*[^*]+\*\*)/g).map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });

    if (!trimmed) {
      return <div key={index} className="h-2" />;
    }

    if (isBullet) {
      return (
        <div key={index} className="flex gap-2 pl-1">
          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />
          <span>{parts}</span>
        </div>
      );
    }

    return <p key={index}>{parts}</p>;
  });
}

export default function ChatAssistant() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');

  const transcriptRef = useRef(null);
  const abortControllerRef = useRef(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    const container = transcriptRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  function handleStop() {
    abortControllerRef.current?.abort();
  }

  async function sendMessage(textToSend) {
    const trimmed = textToSend.trim();
    if (!trimmed || inFlightRef.current) return;

    inFlightRef.current = true;
    setError('');
    setInput('');
    setIsStreaming(true);

    // Exclude static intro message and any empty placeholder
    const historyToSend = messages
      .slice(1)
      .filter((msg) => msg.text.trim().length > 0);

    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'model', text: '' },
    ]);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    let receivedAnyChunk = false;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyToSend,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to get a response from SecurePass AI.');
      }

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const event of events) {
            const dataLines = event
              .split('\n')
              .filter((line) => line.startsWith('data:'))
              .map((line) => line.slice(5).trimStart());

            if (dataLines.length === 0) continue;

            const payload = JSON.parse(dataLines.join('\n'));
            if (payload.error) {
              throw new Error(payload.error);
            }
            if (payload.text) {
              receivedAnyChunk = true;
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === 'model') {
                  updated[updated.length - 1] = {
                    ...last,
                    text: last.text + payload.text,
                  };
                }
                return updated;
              });
            }
          }
        }
      } else {
        const data = await response.json();
        if (data.reply) {
          receivedAnyChunk = true;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: 'model', text: data.reply };
            return updated;
          });
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        if (!receivedAnyChunk) {
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            return last && last.role === 'model' && !last.text ? prev.slice(0, -1) : prev;
          });
        }
      } else {
        if (!receivedAnyChunk) {
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            return last && last.role === 'model' && !last.text ? prev.slice(0, -1) : prev;
          });
        }
        setError(err.message || 'Unable to connect to the AI assistant.');
      }
    } finally {
      abortControllerRef.current = null;
      inFlightRef.current = false;
      setIsStreaming(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleReset() {
    if (isStreaming) {
      handleStop();
    }
    setMessages([INITIAL_MESSAGE]);
    setError('');
    setInput('');
  }

  const showSuggestions = messages.length <= 1 && !isStreaming;

  return (
    <div>
      {/* Primary Section Header with subtle illustration */}
      <div className="mb-6 flex items-center justify-between gap-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F6B4F]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>AI Password Safety Guide</span>
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#1C1917] sm:text-3xl">
            Ask anything about password safety.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600">
            Get clear, practical guidance on passphrases, two-factor authentication, password
            managers, and protecting your accounts.
          </p>
        </div>

        <SecurityGuideIllustration />
      </div>

      {/* Chat Container */}
      <div className="flex flex-col rounded-xl border border-stone-200 bg-white shadow-[0_2px_10px_rgba(28,25,23,0.04)]">
        {/* Subtle Chat Status Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#2F6B4F]" aria-hidden="true" />
            <span className="text-xs font-medium text-stone-600">SecurePass AI Assistant</span>
          </div>
          {messages.length > 1 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-stone-600 hover:border-stone-300 hover:bg-stone-100 hover:text-[#1C1917] transition-colors"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
              New chat
            </button>
          )}
        </div>

        {/* Message Transcript */}
        <div
          ref={transcriptRef}
          className="max-h-[460px] min-h-[260px] space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
        >
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            const isPendingPlaceholder = !isUser && !msg.text && isStreaming;

            return (
              <div
                key={index}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed sm:max-w-[80%] ${
                    isUser
                      ? 'rounded-br-xs bg-[#2F6B4F] text-white shadow-[0_1px_2px_rgba(47,107,79,0.2)]'
                      : 'rounded-bl-xs border border-stone-200/90 bg-[#F7F6F2] text-[#1C1917]'
                  }`}
                >
                  {isPendingPlaceholder ? (
                    <span className="text-stone-500">Thinking...</span>
                  ) : (
                    <div className="space-y-1.5">{renderFormattedText(msg.text)}</div>
                  )}
                </div>
              </div>
            );
          })}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-[#E8C5C3] bg-[#FDF4F3] px-3.5 py-2.5 text-xs text-[#9F3A38]"
            >
              {error}
            </div>
          )}
        </div>

        {/* Suggested Questions */}
        {showSuggestions && (
          <div className="border-t border-stone-100 bg-[#FAF9F6]/60 px-4 py-3.5 sm:px-6">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-stone-500">
              <MessageSquare className="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} />
              <span>Suggested questions</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => sendMessage(question)}
                  className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-left text-xs text-stone-700 hover:border-[#2F6B4F]/50 hover:bg-[#EEF5F1]/70 hover:text-[#1F4D37] transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Distinct Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 rounded-b-xl border-t border-stone-200 bg-[#FCFBF9] p-3 sm:px-4 sm:py-3.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about passwords, 2FA, or password managers..."
            maxLength={1000}
            disabled={isStreaming}
            className="flex-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-[#1C1917] placeholder-stone-400 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)] transition-colors focus:border-[#2F6B4F] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/15 disabled:bg-stone-50 disabled:opacity-65"
          />

          {isStreaming ? (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Stop generation"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 shadow-2xs hover:bg-stone-100 transition-colors"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#2F6B4F] px-4 py-2.5 text-sm font-medium text-white shadow-2xs hover:bg-[#255740] disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400 disabled:shadow-none transition-colors"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2} />
              <span>Send</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
