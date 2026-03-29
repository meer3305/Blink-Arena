export default function LeaderboardPanel({ entries, title = 'Global Top 10' }) {
  return (
    <div className="neon-card p-4">
      <h2 className="mb-3 text-xl font-bold text-neon-cyan">{title}</h2>
      <div className="space-y-2 text-sm">
        {entries.slice(0, 10).map((row, idx) => (
          <div key={row.id ?? idx} className="flex items-center justify-between rounded bg-slate-800/70 px-3 py-2">
            <div>
              <span className="font-semibold text-neon-pink">#{idx + 1}</span> {row.player_name}
              <span className="ml-2 text-slate-400">{row.mode}</span>
            </div>
            <div className="text-neon-green">{row.score}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
