'use client';

import { useState } from 'react';

export default function Home() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<{ corrected: string; explanation: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const checkGrammar = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/grammar/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Request failed');
      }
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 to-slate-900 text-slate-100 flex items-start justify-center px-4 py-16">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Forum Grammar Checker</h1>
          <p className="text-slate-400 mt-2 text-sm">
            Paste your forum question below and get an instant grammar fix.
          </p>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your forum question here..."
            rows={5}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none transition"
          />

          <button
            onClick={checkGrammar}
            disabled={loading || !text.trim()}
            className="mt-4 w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Checking...
              </>
            ) : (
              'Check Grammar'
            )}
          </button>

          {error && (
            <p className="mt-4 text-sm text-red-400 bg-red-950/40 border border-red-900 rounded-lg px-4 py-3">
              {error}
            </p>
          )}
        </div>

        {result && (
          <div className="mt-6 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur animate-in fade-in duration-300">
            <div className="mb-4">
              <h3 className="text-xs uppercase tracking-wide text-emerald-400 font-semibold mb-2">
                Corrected Text
              </h3>
              <p className="text-slate-100 leading-relaxed">{result.corrected}</p>
            </div>
            <div className="pt-4 border-t border-slate-800">
              <h3 className="text-xs uppercase tracking-wide text-indigo-400 font-semibold mb-2">
                Explanation
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">{result.explanation}</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}