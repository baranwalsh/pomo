"use client"

import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { signOut } from "@/lib/actions/auth"

interface UserMenuProps {
  email: string
}

export function UserMenu({ email }: UserMenuProps) {
  return (
    <div className="flex items-center gap-4 p-4 border-b">
      <div className="flex-1">
        <p className="text-sm text-muted-foreground">Signed in as</p>
        <p className="text-sm font-medium">{email}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={() => signOut()}>
        <LogOut className="w-4 h-4 mr-2" />
        Sign Out
      </Button>
    </div>
  )
}
