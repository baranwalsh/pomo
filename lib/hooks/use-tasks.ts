"use client"

import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { RealtimeChannel } from "@supabase/supabase-js"

export interface Task {
  id: string
  user_id: string
  title: string
  completed: boolean
  timer_mode: "pomodoro" | "countdown" | "stopwatch" | null
  timer_duration: number | null
  time_spent: number
  created_at: string
  updated_at: string
  completed_at: string | null
}

export function useTasks(userId: string) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = getSupabaseBrowserClient()

  // Fetch tasks from database
  useEffect(() => {
    async function fetchTasks() {
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", userId)
        .order("completed", { ascending: true })
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching tasks:", error)
      } else {
        setTasks(data || [])
      }
      setLoading(false)
    }

    fetchTasks()
  }, [userId, supabase])

  // Subscribe to real-time changes
  useEffect(() => {
    const channel: RealtimeChannel = supabase
      .channel("tasks-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setTasks((current) => [...current, payload.new as Task])
          } else if (payload.eventType === "UPDATE") {
            setTasks((current) => current.map((task) => (task.id === payload.new.id ? (payload.new as Task) : task)))
          } else if (payload.eventType === "DELETE") {
            setTasks((current) => current.filter((task) => task.id !== payload.old.id))
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId, supabase])

  // Add task
  const addTask = async (title: string) => {
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        user_id: userId,
        title,
        completed: false,
        time_spent: 0,
      })
      .select()
      .single()

    if (error) {
      console.error("Error adding task:", error)
      return null
    }

    return data
  }

  // Update task
  const updateTask = async (id: string, updates: Partial<Task>) => {
    const { error } = await supabase.from("tasks").update(updates).eq("id", id)

    if (error) {
      console.error("Error updating task:", error)
    }
  }

  // Toggle task completion
  const toggleTask = async (id: string) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return

    await updateTask(id, {
      completed: !task.completed,
      completed_at: !task.completed ? new Date().toISOString() : null,
    })
  }

  // Delete task
  const deleteTask = async (id: string) => {
    const { error } = await supabase.from("tasks").delete().eq("id", id)

    if (error) {
      console.error("Error deleting task:", error)
    }
  }

  // Update task timer
  const updateTaskTimer = async (id: string, timeSpent: number) => {
    await updateTask(id, { time_spent: timeSpent })
  }

  return {
    tasks,
    loading,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    updateTaskTimer,
  }
}
