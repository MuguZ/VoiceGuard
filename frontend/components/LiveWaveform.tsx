"use client";

import { useEffect, useRef } from "react";

export default function LiveWaveform({ recording, blocked }: { recording: boolean; blocked: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recordingRef = useRef(recording);
  const blockedRef = useRef(blocked);
  recordingRef.current = recording;
  blockedRef.current = blocked;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let stream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let raf = 0;
    let running = true;
    const data = new Uint8Array(1024);

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioCtx = new AudioContext();
        const source = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);
      } catch {
        /* mic denied – wave stays flat */
      }
    })();

    const draw = () => {
      if (!running) return;
      raf = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 2;
      ctx.strokeStyle = blockedRef.current ? "#ef4444" : "#10b981";
      ctx.beginPath();
      if (analyser && recordingRef.current) {
        analyser.getByteTimeDomainData(data);
        for (let i = 0; i < data.length; i++) {
          const x = (i / data.length) * w;
          const y = (data[i] / 255) * h;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
      }
      ctx.stroke();
    };
    draw();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      audioCtx?.close();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={140}
      className="w-full rounded-lg bg-zinc-950 border border-zinc-800"
    />
  );
}