"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [skillLevel, setSkillLevel] = useState("intermediate");
  const [focus, setFocus] = useState("general");
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFile = (f: File) => {
    if (f.type.startsWith("video/") || f.name.match(/\.(mp4|mov|avi|webm|mkv)$/i)) {
      setFile(f);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("video", file);
    formData.append("skillLevel", skillLevel);
    formData.append("focus", focus);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Analysis failed");

      const data = await res.json();
      router.push(`/results?id=${data.analysisId}`);
    } catch (err) {
      console.error(err);
      setUploading(false);
    }
  };

  return (
    <main className="flex flex-col items-center min-h-screen px-4 py-16">
      <h1 className="text-3xl font-bold mb-2">Upload Your Run</h1>
      <p className="text-[var(--muted)] mb-8">Drop your snowboard footage below</p>

      <div
        className={`w-full max-w-lg border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer ${
          dragActive
            ? "border-[var(--accent)] bg-blue-500/10"
            : file
            ? "border-[var(--success)] bg-green-500/5"
            : "border-[var(--card-border)] bg-[var(--card)] hover:border-[var(--muted)]"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        <div className="text-4xl mb-3">{file ? "✅" : "📹"}</div>
        <p className="font-semibold">
          {file ? file.name : "Drop video here or click to browse"}
        </p>
        <p className="text-sm text-[var(--muted)] mt-1">
          MP4, MOV, AVI, WebM — up to 500MB
        </p>
      </div>

      {file && (
        <div className="w-full max-w-lg mt-8 space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Skill Level</label>
            <div className="flex gap-2">
              {["beginner", "intermediate", "advanced", "expert"].map((level) => (
                <button
                  key={level}
                  onClick={() => setSkillLevel(level)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                    skillLevel === level
                      ? "bg-[var(--accent)] text-white"
                      : "bg-[var(--card)] border border-[var(--card-border)] hover:border-[var(--muted)]"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Focus Area</label>
            <div className="flex gap-2 flex-wrap">
              {[
                { value: "general", label: "Full Review" },
                { value: "carving", label: "Carving" },
                { value: "buttering", label: "Buttering" },
                { value: "jumps", label: "Jumps" },
                { value: "powder", label: "Powder" },
                { value: "switch", label: "Switch" },
              ].map((f) => (
                <button
                  key={f.value}
                  onClick={() => setFocus(f.value)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    focus === f.value
                      ? "bg-[var(--accent)] text-white"
                      : "bg-[var(--card)] border border-[var(--card-border)] hover:border-[var(--muted)]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold transition-colors disabled:opacity-50"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Analyzing your run...
              </span>
            ) : (
              "🧠 Analyze My Run"
            )}
          </button>
        </div>
      )}
    </main>
  );
}
