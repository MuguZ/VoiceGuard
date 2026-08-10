"use client";

import { useState } from "react";
import { AudioWaveform, FlaskConical, Mic, Square } from "lucide-react";
import LiveWaveform from "./LiveWaveform";
import VerdictBanner from "./VerdictBanner";
import StatsBar from "./StatsBar";
import { useRecorder } from "@/hooks/useRecorder";
import { analyseAudio } from "@/lib/api";
import type { Verdict } from "@/lib/types";

export default function Dashboard() {
  const { recording, start, stop } = useRecorder();
  const [analyzing, setAnalyzing] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [demoMode, setDemoMode] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const startCall = async () => {
    setError(null);
    setVerdict(null);
    await start();
  };

  const stopAndAnalyse = async () => {
    setAnalyzing(true);
    const blob = await stop();
    try {
      setVerdict(demoMode ? mockVerdict() : await analyseAudio(blob));
    } catch {
      setError("Backend unreachable. Turn Demo Mode ON, or start FastAPI on :8000.");
    }
    setAnalyzing(false);
  };

  return (
    <main className="min-h-screen flex flex-col">
      <header className="flex items-center justify-between border-b border-zinc-800 px-8 py-4">
        <div className="flex items-baseline gap-3">
          <AudioWaveform className="h-6 w-6 text-emerald-400 self-center" />
          <h1 className="text-xl font-black tracking-[0.3em]">VOICEGUARD</h1>
          <span className="hidden sm:inline text-[10px] tracking-[0.3em] text-zinc-500">DEEPFAKE CALL ANALYSER</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-red-400">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
          LIVE CALL
        </div>
      </header>

      <section className="grid flex-1 gap-6 p-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-widest text-zinc-400">LIVE CALL AUDIO</h2>
            <button onClick={() => setDemoMode((d) => !d)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border ${
                demoMode ? "border-amber-500/60 text-amber-300 bg-amber-500/10" : "border-zinc-700 text-zinc-500"
              }`}>
              <FlaskConical className="h-3.5 w-3.5" /> Demo mode {demoMode ? "ON" : "OFF"}
            </button>
          </div>

          <LiveWaveform recording={recording} blocked={verdict?.is_deepfake ?? false} />

          <div className="flex items-center gap-4">
            {recording ? (
              <button onClick={stopAndAnalyse}
                className="flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-500 px-5 py-3 font-semibold">
                <Square className="h-4 w-4 fill-current" /> Stop & Analyse
              </button>
            ) : (
              <button onClick={startCall} disabled={analyzing}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-5 py-3 font-semibold disabled:opacity-40">
                <Mic className="h-4 w-4" /> Start Live Call
              </button>
            )}
            <p className="text-xs text-zinc-500">
              {recording ? "Listening… speak or play the cloned voice, then stop." : "Capture 3–10 seconds of call audio."}
            </p>
          </div>
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <VerdictBanner verdict={verdict} analyzing={analyzing} />
      </section>

      <StatsBar />
    </main>
  );
}

function mockVerdict(): Verdict {
  const fake = Math.random() > 0.5;
  return { is_deepfake: fake, confidence: fake ? 0.98 : 0.96 };
}