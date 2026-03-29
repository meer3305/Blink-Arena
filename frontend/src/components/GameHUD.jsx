export default function GameHUD({ mode, score, combo, accuracy, reactionTime, blinks }) {
  return (
    <div className="neon-card grid grid-cols-2 gap-3 p-4 md:grid-cols-6">
      <Metric label="Mode" value={mode} />
      <Metric label="Score" value={score} />
      <Metric label="Combo" value={`x${combo}`} />
      <Metric label="Accuracy" value={`${accuracy.toFixed(1)}%`} />
      <Metric label="Reaction" value={`${reactionTime.toFixed(0)}ms`} />
      <Metric label="Blinks" value={blinks} />
    </div>
  )
}

function Metric({ label, value }) {
  return (
    <div className="rounded bg-slate-800/70 p-2 text-center">
      <div className="text-xs uppercase tracking-wide text-slate-400">{label}</div>
      <div className="text-lg font-bold text-neon-cyan">{value}</div>
    </div>
  )
}
