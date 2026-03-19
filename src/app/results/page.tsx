"use client";

import { useEffect, useState } from "use";

interface Feedback {
  overallScore: number;
  summary: string;
  stance: string;
  edgeControl: string;
  bodyMechanics: string;
  lineChoice: string;
  drills: string[];
  timestamps: { time: number; feedback: string }[];
  progressionTip: string;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function ScoreRing({ score }: { score: number }) {
  const color =
    score >= 8 ? "text-[var(--success)]" :
    score >= 5 ? "text-[var(--warning)]" :
    "text-red-500";
  const label =
    score >= 8 ? "Ripping" :
    score >= 6 ? "Solid" :
    score >= 4 ? "Progressing" :
    "Building Foundation";

  return (
    <div className="flex flex-col items-center">
      <div className={`text-6xl font-bold ${color}`}>{score}/10</div>
      <div className={`text-sm font-semibold mt-1 ${color}`}>{label}</div>
    </div>
  );
}

function FeedbackCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="p-4 rounded-lg bg-[var(--card)] border border-[var(--card-border)]">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <h3 className="font-semibold text-sm">{title}</h3>
      </div>
      <p className="text-sm text-[var(--muted)] leading-relaxed">{text}</p>
    </div>
  );
}

export default function ResultsPage({ searchParams }: { searchParams: Promise<{ id: string }> }) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    searchParams.then(async (params) => {
      if (!params.id) {
        setError("No analysis ID provided");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/analyze?id=${params.id}`);
        if (!res.ok) throw new Error("Failed to load results");
        const data = await res.json();
        setFeedback(data.feedback);
      } catch {
        setError("Could not load analysis results");
      } finally {
        setLoading(false);
      }
    });
  }, [searchParams]);

  if (loading) {
    return (
      <main className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <svg className="animate-spin h-12 w-12 mx-auto mb-4 text-[var(--accent)]" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-[var(--muted)]">Analyzing your run...</p>
        </div>
      </main>
    );
  }

  if (error || !feedback) {
    return (
      <main className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-4xl mb-4">😬</div>
          <p className="text-[var(--muted)]">{error || "No results found"}</p>
          <a href="/upload" className="text-[var(--accent)] hover:underline mt-2 inline-block">
            Try another upload
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Your Run Analysis</h1>
        <ScoreRing score={feedback.overallScore} />
        <p className="text-[var(--muted)] mt-4 max-w-lg mx-auto">{feedback.summary}</p>
      </div>

      {/* Timestamped Feedback */}
      {feedback.timestamps.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold mb-4">🎥 Timeline</h2>
          <div className="space-y-3">
            {feedback.timestamps.map((ts, i) => (
              <div key={i} className="flex gap-4 p-4 rounded-lg bg-[var(--card)] border border-[var(--card-border)]">
                <div className="text-sm font-mono text-[var(--accent)] whitespace-nowrap pt-0.5">
                  {formatTime(ts.time)}
                </div>
                <p className="text-sm text-[var(--muted)]">{ts.feedback}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Category Breakdown */}
      <section className="mb-8 space-y-3">
        <h2 className="text-xl font-bold mb-4">📊 Breakdown</h2>
        <FeedbackCard icon="⚖️" title="Stance & Balance" text={feedback.stance} />
        <FeedbackCard icon="🔄" title="Edge Control" text={feedback.edgeControl} />
        <FeedbackCard icon="🤸" title="Body Mechanics" text={feedback.bodyMechanics} />
        <FeedbackCard icon="🏔️" title="Line Choice" text={feedback.lineChoice} />
      </section>

      {/* Drills */}
      <section className="mb-8">
        <h2 className="text-xl font-bold mb-4">🏋️ Recommended Drills</h2>
        <div className="space-y-2">
          {feedback.drills.map((drill, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-lg bg-[var(--card)] border border-[var(--card-border)]">
              <span className="text-[var(--accent)] font-bold">{i + 1}.</span>
              <p className="text-sm">{drill}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Progression */}
      <section className="mb-12 p-6 rounded-xl bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
        <h2 className="text-xl font-bold mb-2">🚀 Next Step</h2>
        <p className="text-[var(--muted)]">{feedback.progressionTip}</p>
      </section>

      <div className="text-center">
        <a
          href="/upload"
          className="px-8 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold transition-colors inline-block"
        >
          Analyze Another Run
        </a>
      </div>
    </main>
  );
}
