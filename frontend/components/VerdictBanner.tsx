"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import type { Verdict } from "@/lib/types";

export default function VerdictBanner({ verdict, analyzing }: { verdict: Verdict | null; analyzing: boolean }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 flex flex-col">
      <h2 className="text-sm font-semibold tracking-widest text-zinc-400 mb-6">TRANSACTION VERDICT</h2>
      <AnimatePresence mode="wait">
        {analyzing ? (
          <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-1 flex-col items-center justify-center gap-3 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
            <p className="text-sm">Running Wav2Vec2 deepfake detection…</p>
          </motion.div>
        ) : verdict ? (
          verdict.is_deepfake ? (
            <motion.div key="blocked" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="flex-1 rounded-xl border-2 border-red-500 bg-red-950/40 p-6 shadow-[0_0_60px_rgba(239,68,68,0.25)] flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <ShieldAlert className="h-10 w-10 text-red-400 animate-pulse" />
                <h3 className="text-2xl font-black tracking-widest text-red-400">TRANSACTION BLOCKED</h3>
              </div>
              <p className="text-red-200">Deepfake voice detected</p>
              <Confidence value={verdict.confidence} tone="red" />
              <p className="text-xs text-red-300/70">Agent alerted · call flagged for fraud review</p>
            </motion.div>
          ) : (
            <motion.div key="verified" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="flex-1 rounded-xl border-2 border-emerald-500 bg-emerald-950/40 p-6 shadow-[0_0_60px_rgba(16,185,129,0.2)] flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-10 w-10 text-emerald-400" />
                <h3 className="text-2xl font-black tracking-widest text-emerald-400">VOICE VERIFIED</h3>
              </div>
              <p className="text-emerald-200">Human speaker</p>
              <Confidence value={verdict.confidence} tone="green" />
              <p className="text-xs text-emerald-300/70">Transaction allowed to proceed</p>
            </motion.div>
          )
        ) : (
          <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-1 items-center justify-center text-sm text-zinc-600">
            Awaiting live call…
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Confidence({ value, tone }: { value: number; tone: "red" | "green" }) {
  return (
    <div>
      <p className="text-xs text-zinc-400 mb-1">Confidence</p>
      <p className={`text-5xl font-black ${tone === "red" ? "text-red-400" : "text-emerald-400"}`}>
        {Math.round(value * 100)}%
      </p>
    </div>
  );
}