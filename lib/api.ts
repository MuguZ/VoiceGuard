import type { Verdict } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function analyseAudio(blob: Blob): Promise<Verdict> {
  const form = new FormData();
  form.append("file", blob, "live_call.wav");
  const res = await fetch(`${API_URL}/analyze`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return (await res.json()) as Verdict;
}