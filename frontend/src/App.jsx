import { useMemo, useState } from 'react'
import GameHUD from './components/GameHUD'
import LeaderboardPanel from './components/LeaderboardPanel'
import { useLeaderboard } from './hooks/useLeaderboard'
import { useWebcamPointer } from './hooks/useWebcamPointer'
import { adaptiveDifficulty, coachFeedback, computeScore, MODES } from './game/engine'

export default function App() {
  const [mode, setMode] = useState('classic')
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [combo, setCombo] = useState(0)
  const { entries } = useLeaderboard('all')
  const { videoRef, pointer, blinkCount } = useWebcamPointer()

  const analytics = useMemo(() => {
    const attempts = Math.max(correct + wrong, 1)
    const accuracy = (correct / attempts) * 100
    return {
      accuracy,
      reactionTimeMs: 450 + wrong * 30 + Math.random() * 120
    }
  }, [correct, wrong])

  const difficulty = adaptiveDifficulty(analytics, mode)
  const missRate = (wrong / Math.max(correct + wrong, 1)) * 100
  const score = computeScore({ correct, wrong, combo, mode, powerUp: combo > 5 ? 'double_points' : null })
  const coach = coachFeedback({ accuracy: analytics.accuracy, reactionTimeMs: analytics.reactionTimeMs, missRate })

  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-4 p-4 text-white">
      <header className="neon-card flex flex-wrap items-center justify-between gap-3 p-4">
        <h1 className="text-3xl font-black text-neon-pink">Blink Arena</h1>
        <div className="flex gap-2">
          {Object.keys(MODES).map((m) => (
            <button
              key={m}
              className={`rounded px-3 py-2 text-sm font-semibold ${mode === m ? 'bg-cyan-500 text-slate-900' : 'bg-slate-800'}`}
              onClick={() => {
                setMode(m)
                setCorrect(0)
                setWrong(0)
                setCombo(0)
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </header>

      <GameHUD mode={mode} score={score} combo={combo} accuracy={analytics.accuracy} reactionTime={analytics.reactionTimeMs} blinks={blinkCount} />

      <section className="grid gap-4 md:grid-cols-3">
        <div className="neon-card relative col-span-2 overflow-hidden p-4">
          <video ref={videoRef} className="h-[420px] w-full rounded-xl object-cover opacity-40" muted playsInline />
          <div
            className="pointer-events-none absolute h-4 w-4 rounded-full bg-pink-500 shadow-[0_0_15px_#ec4899]"
            style={{ left: `${pointer.x * 100}%`, top: `${pointer.y * 100}%`, transform: 'translate(-50%, -50%)' }}
          />
          <div className="absolute bottom-4 left-4 flex gap-2">
            <button className="rounded bg-green-500 px-3 py-2 text-black" onClick={() => { setCorrect((v) => v + 1); setCombo((v) => v + 1) }}>Correct Blink</button>
            <button className="rounded bg-red-500 px-3 py-2" onClick={() => { setWrong((v) => v + 1); setCombo(0) }}>Wrong Blink</button>
          </div>
          <p className="absolute left-4 top-4 max-w-md rounded bg-slate-900/80 px-3 py-2 text-xs text-cyan-200">AI Coach: {coach}</p>
          <p className="absolute right-4 top-4 rounded bg-slate-900/80 px-2 py-1 text-xs">Speed: {difficulty.speed}px/s</p>
        </div>

        <LeaderboardPanel entries={entries} />
      </section>
    </main>
  )
}
