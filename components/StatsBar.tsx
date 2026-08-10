const STATS = [
  { value: "3 sec", label: "of clear audio is enough to clone a voice with ~85% accuracy" },
  { value: "149%", label: "rise in synthetic-voice attacks on banks, recorded in 2025" },
  { value: "70%", label: "of people can't confidently tell a cloned voice from a real one" },
];

export default function StatsBar() {
  return (
    <footer className="grid grid-cols-1 sm:grid-cols-3 gap-px border-t border-zinc-800 bg-zinc-800">
      {STATS.map((s) => (
        <div key={s.value} className="bg-zinc-950 px-8 py-4 flex items-baseline gap-3">
          <span className="text-2xl font-black text-zinc-100">{s.value}</span>
          <span className="text-xs text-zinc-500">{s.label}</span>
        </div>
      ))}
    </footer>
  );
}