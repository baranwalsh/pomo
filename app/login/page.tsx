import { AuthForm } from "@/components/auth-form"
import { getUser } from "@/lib/actions/auth"
import { redirect } from "next/navigation"

export default async function LoginPage() {
  const user = await getUser()

  if (user) {
    redirect("/")
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background">
      <AuthForm />
    </main>
  )
}
