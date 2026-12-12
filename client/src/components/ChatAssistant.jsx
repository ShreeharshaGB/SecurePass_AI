import { useEffect, useRef, useState } from 'react';
import { Bot, RotateCcw, Send, Sparkles, User } from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  'How do I create a strong, memorable password?',
  'Why is two-factor authentication (2FA) important?',
  'Are password managers safe to use?',
  'What are common unsafe password habits to avoid?',
];

const INITIAL_MESSAGE = {
  role: 'model',
  text: 'Hello! I am SecurePass AI, your password safety assistant. Ask me anything about creating strong passwords, two-factor authentication (2FA), password managers, or staying safe from credential attacks.',
};

function renderFormattedText(text) {
  const lines = text.split('\n');
  return lines.map((line, index) => {
    const trimmed = line.trim();
    const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ');
    const content = isBullet ? trimmed.slice(2) : line;

    // Render **bold** segments safely without dangerouslySetInnerHTML
    const parts = content.split(/(\*\*[^*]+\*\*)/g).map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-semibold text-white">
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
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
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
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  async function sendMessage(textToSend) {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setError('');
    const userMessage = { role: 'user', text: trimmed };
    // Exclude the initial static greeting when sending conversation history to Gemini
    const historyToSend = messages.slice(1);

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyToSend,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get a response from SecurePass AI.');
      }

      setMessages((prev) => [
        ...prev,
        { role: 'model', text: data.reply || 'I could not generate a response. Please try again.' },
      ]);
    } catch (err) {
      setError(err.message || 'Unable to connect to the AI assistant.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  function handleReset() {
    setMessages([INITIAL_MESSAGE]);
    setError('');
    setInput('');
  }

  const showSuggestions = messages.length <= 1;

  return (
    <section
      aria-label="AI Password Safety Chatbot"
      className="flex h-[600px] flex-col rounded-2xl border border-slate-800 bg-slate-900/80 shadow-lg shadow-black/30 lg:h-[660px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">AI Password Safety Chatbot</h2>
            <p className="text-xs text-slate-400">
              Powered by Google Gemini • Multi-turn security guidance
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={isLoading || messages.length <= 1}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          New Chat
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={index}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                  isUser
                    ? 'border-blue-500/40 bg-blue-600 text-white'
                    : 'border-slate-700 bg-slate-950 text-blue-400'
                }`}
              >
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-800 bg-slate-950/90 text-slate-200'
                }`}
              >
                <div className="space-y-1.5">{renderFormattedText(msg.text)}</div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-950 text-blue-400">
              <Bot className="h-4 w-4" />
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/90 px-4 py-3 text-sm text-slate-400">
              Thinking...
            </div>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300"
          >
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      {showSuggestions && (
        <div className="border-t border-slate-800/80 bg-slate-950/40 px-5 py-3 sm:px-6">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Suggested questions</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => sendMessage(question)}
                disabled={isLoading}
                className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-left text-xs text-slate-300 hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-200 disabled:opacity-50"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-slate-800 px-4 py-3 sm:px-6"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about password security, 2FA, or password managers..."
          maxLength={1000}
          disabled={isLoading}
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          aria-label="Send message"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </section>
  );
}
