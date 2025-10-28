"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCcw } from "lucide-react"
import { Input } from "@/components/ui/input"

type TimerMode = "pomodoro" | "countdown" | "stopwatch"

export function TimerSection() {
  const [mode, setMode] = useState<TimerMode>("pomodoro")
  const [time, setTime] = useState(25 * 60) // 25 minutes for pomodoro
  const [isRunning, setIsRunning] = useState(false)
  const [customMinutes, setCustomMinutes] = useState("25")

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning) {
      interval = setInterval(() => {
        setTime((prevTime) => {
          if (mode === "stopwatch") {
            return prevTime + 1
          } else {
            if (prevTime <= 0) {
              setIsRunning(false)
              return 0
            }
            return prevTime - 1
          }
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, mode])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleModeChange = (newMode: TimerMode) => {
    setMode(newMode)
    setIsRunning(false)

    if (newMode === "pomodoro") {
      setTime(25 * 60)
      setCustomMinutes("25")
    } else if (newMode === "countdown") {
      setTime(Number.parseInt(customMinutes) * 60 || 0)
    } else {
      setTime(0)
    }
  }

  const handleReset = () => {
    setIsRunning(false)
    if (mode === "pomodoro") {
      setTime(25 * 60)
    } else if (mode === "countdown") {
      setTime(Number.parseInt(customMinutes) * 60 || 0)
    } else {
      setTime(0)
    }
  }

  const handleCustomTimeChange = (value: string) => {
    setCustomMinutes(value)
    if (mode === "countdown" && !isRunning) {
      setTime(Number.parseInt(value) * 60 || 0)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Mode Toggle */}
      <div className="flex gap-2 justify-center">
        <Button
          variant={mode === "pomodoro" ? "default" : "ghost"}
          onClick={() => handleModeChange("pomodoro")}
          className="text-sm"
        >
          Pomodoro
        </Button>
        <Button
          variant={mode === "countdown" ? "default" : "ghost"}
          onClick={() => handleModeChange("countdown")}
          className="text-sm"
        >
          Countdown
        </Button>
        <Button
          variant={mode === "stopwatch" ? "default" : "ghost"}
          onClick={() => handleModeChange("stopwatch")}
          className="text-sm"
        >
          Stopwatch
        </Button>
      </div>

      {/* Timer Display */}
      <div className="flex flex-col items-center gap-6">
        <div className="text-7xl font-light tracking-tight text-foreground font-sans">{formatTime(time)}</div>

        {/* Custom Time Input for Countdown */}
        {mode === "countdown" && (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              value={customMinutes}
              onChange={(e) => handleCustomTimeChange(e.target.value)}
              className="w-20 text-center"
              min="0"
              disabled={isRunning}
            />
            <span className="text-sm text-muted-foreground">minutes</span>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-3">
          <Button size="lg" onClick={() => setIsRunning(!isRunning)} className="w-24">
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start
              </>
            )}
          </Button>
          <Button size="lg" variant="outline" onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
        </div>
      </div>
    </div>
  )
}
