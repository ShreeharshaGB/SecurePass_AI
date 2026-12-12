import { Shield } from 'lucide-react';
import ChatAssistant from './components/ChatAssistant';
import PasswordChecker from './components/PasswordChecker';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-500/40 bg-blue-600/15 text-blue-400">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                SecurePass AI
              </h1>
              <p className="text-xs text-blue-300/90 sm:text-sm">
                Your Personal AI Password Safety Assistant
              </p>
            </div>
          </div>

          <div className="hidden text-right text-xs text-slate-400 sm:block">
            <p className="font-medium text-slate-300">AI Mini Project (BCS515B)</p>
            <p>Shreeharsha • USN: 4SU24CS089</p>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ChatAssistant />
          </div>
          <div className="lg:col-span-5">
            <PasswordChecker />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        SecurePass AI • Artificial Intelligence Mini Project (BCS515B) • Student: Shreeharsha
        (USN: 4SU24CS089)
      </footer>
    </div>
  );
}
