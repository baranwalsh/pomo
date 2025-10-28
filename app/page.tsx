import { TimerSection } from "@/components/timer-section"
import { TaskList } from "@/components/task-list"
import { AuthForm } from "@/components/auth-form"
import { UserMenu } from "@/components/user-menu"
import { getUser } from "@/lib/actions/auth"

export default async function Home() {
  const user = await getUser()

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background">
        <AuthForm />
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col font-sans">
      <UserMenu email={user.email || ""} />
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-6 gap-8">
        <TimerSection />
        <TaskList userId={user.id} />
      </div>
    </main>
  )
}
