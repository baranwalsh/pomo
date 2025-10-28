"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { TaskTimer } from "@/components/task-timer"
import { useTasks } from "@/lib/hooks/use-tasks"

interface TaskListProps {
  userId: string
}

export function TaskList({ userId }: TaskListProps) {
  const { tasks, loading, addTask, toggleTask, deleteTask, updateTaskTimer } = useTasks(userId)
  const [newTaskText, setNewTaskText] = useState("")
  const [activeTaskTimer, setActiveTaskTimer] = useState<string | null>(null)

  const handleAddTask = async () => {
    if (newTaskText.trim()) {
      await addTask(newTaskText)
      setNewTaskText("")
    }
  }

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id)
    if (activeTaskTimer === id) {
      setActiveTaskTimer(null)
    }
  }

  const handleUpdateTaskTimer = async (id: string, seconds: number) => {
    await updateTaskTimer(id, seconds)
  }

  // Sort tasks: incomplete first, then completed
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed === b.completed) return 0
    return a.completed ? 1 : -1
  })

  const totalTime = tasks.reduce((acc, task) => acc + task.time_spent, 0)
  const formatTotalTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${mins}m`
  }

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground text-sm">Loading tasks...</div>
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header with Total Time */}
      <div className="flex items-center justify-between pb-2 border-b">
        <h2 className="text-sm font-medium text-muted-foreground">Total Time: {formatTotalTime(totalTime)}</h2>
        <div className="text-sm text-muted-foreground">{tasks.filter((t) => !t.completed).length} active</div>
      </div>

      {/* Add Task Input */}
      <div className="flex gap-2">
        <Input
          placeholder="Add a new task..."
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleAddTask()
            }
          }}
          className="flex-1"
        />
        <Button onClick={handleAddTask}>Add</Button>
      </div>

      {/* Task List */}
      <div className="flex flex-col gap-2">
        {sortedTasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group"
          >
            <Checkbox checked={task.completed} onCheckedChange={() => toggleTask(task.id)} />
            <span
              className={`flex-1 text-sm ${task.completed ? "line-through text-muted-foreground" : "text-foreground"}`}
            >
              {task.title}
            </span>

            {/* Task Timer */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground font-mono w-12 text-right">
                {Math.floor(task.time_spent / 60)}m
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDeleteTask(task.id)}
                className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">No tasks yet. Add one to get started.</div>
        )}
      </div>

      {/* Active Task Timer Modal */}
      {activeTaskTimer && (
        <TaskTimer
          taskId={activeTaskTimer}
          taskText={tasks.find((t) => t.id === activeTaskTimer)?.title || ""}
          initialSeconds={tasks.find((t) => t.id === activeTaskTimer)?.time_spent || 0}
          onClose={() => setActiveTaskTimer(null)}
          onUpdateTime={(seconds) => handleUpdateTaskTimer(activeTaskTimer, seconds)}
        />
      )}
    </div>
  )
}
