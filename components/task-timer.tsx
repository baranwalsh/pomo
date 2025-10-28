"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Play, Pause, X } from "lucide-react"

interface TaskTimerProps {
  taskId: string
  taskText: string
  initialSeconds: number
  onClose: () => void
  onUpdateTime: (seconds: number) => void
}

export function TaskTimer({ taskText, initialSeconds, onClose, onUpdateTime }: TaskTimerProps) {
  const [seconds, setSeconds] = useState(initialSeconds)
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          const newSeconds = prev + 1
          onUpdateTime(newSeconds)
          return newSeconds
        })
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isRunning, onUpdateTime])

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const remainingSecs = secs % 60
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`
  }

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-card border rounded-lg p-8 max-w-md w-full mx-4 shadow-lg">
        <div className="flex items-start justify-between mb-6">
          <h3 className="text-lg font-medium text-balance">{taskText}</h3>
          <Button size="sm" variant="ghost" onClick={onClose} className="h-8 w-8 p-0">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex flex-col items-center gap-6">
          <div className="text-6xl font-mono font-light tracking-tight">{formatTime(seconds)}</div>

          <Button size="lg" onClick={() => setIsRunning(!isRunning)} className="w-32">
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
        </div>
      </div>
    </div>
  )
}
