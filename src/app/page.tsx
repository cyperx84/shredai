import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen px-4">
      <div className="text-center max-w-2xl">
        <div className="text-6xl mb-6">🏂</div>
        <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
          ShredAI
        </h1>
        <p className="text-xl text-[var(--muted)] mb-8">
          Upload your snowboard footage. Get instant AI coaching on technique,
          form, and progression.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link
            href="/upload"
            className="px-8 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold transition-colors"
          >
            Upload Video
          </Link>
          <Link
            href="#how-it-works"
            className="px-8 py-3 rounded-lg border border-[var(--card-border)] hover:border-[var(--muted)] font-semibold transition-colors"
          >
            How It Works
          </Link>
        </div>
      </div>

      <div id="how-it-works" className="max-w-3xl w-full mt-8">
        <h2 className="text-2xl font-bold text-center mb-8">How It Works</h2>
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--card-border)]">
            <div className="text-3xl mb-3">📹</div>
            <h3 className="font-semibold mb-2">1. Upload</h3>
            <p className="text-sm text-[var(--muted)]">
              Drop your snowboard clip — any angle, any terrain. We handle the rest.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--card-border)]">
            <div className="text-3xl mb-3">🧠</div>
            <h3 className="font-semibold mb-2">2. Analyze</h3>
            <p className="text-sm text-[var(--muted)]">
              AI extracts frames, analyzes your body position, edge control, and line choice.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-[var(--card)] border border-[var(--card-border)]">
            <div className="text-3xl mb-3">🎯</div>
            <h3 className="font-semibold mb-2">3. Improve</h3>
            <p className="text-sm text-[var(--muted)]">
              Get specific drills, timestamped feedback, and progression tips tailored to you.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl w-full mt-16">
        <h2 className="text-2xl font-bold text-center mb-8">What We Analyze</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { icon: "⚖️", label: "Stance & Balance", desc: "Weight distribution, knee bend, core stability" },
            { icon: "🔄", label: "Edge Control", desc: "Initiation, pressure, transition smoothness" },
            { icon: "🏔️", label: "Line Choice", desc: "Route selection, speed management, terrain reading" },
            { icon: "🤸", label: "Body Mechanics", desc: "Shoulder position, hip alignment, arm placement" },
            { icon: "💨", label: "Carving Quality", desc: "Edge angle, arc consistency, spray pattern" },
            { icon: "📊", label: "Progression Path", desc: "Current level assessment, next skills to unlock" },
          ].map((item) => (
            <div key={item.label} className="flex gap-4 p-4 rounded-lg bg-[var(--card)] border border-[var(--card-border)]">
              <div className="text-2xl">{item.icon}</div>
              <div>
                <h3 className="font-semibold text-sm">{item.label}</h3>
                <p className="text-xs text-[var(--muted)]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
