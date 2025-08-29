'use client'

import { useAuth } from '@/app/contexts/AuthContext'
import { signOut } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Header() {
  const { user, loading } = useAuth()
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push('/sign-in')
  }

  return (
    <header className="border-b border-black/[.08] dark:border-white/[.145] bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <a href="/" className="font-semibold tracking-tight">
          Polling App
        </a>
        <div className="flex items-center gap-3 text-sm">
          <a href="/polls" className="hover:underline">
            Polls
          </a>
          <a href="/polls/new" className="hover:underline">
            New Poll
          </a>
          {!loading &&
            (user ? (
              <button onClick={handleSignOut} className="hover:underline">
                Sign out
              </button>
            ) : (
              <a href="/sign-in" className="hover:underline">
                Sign in
              </a>
            ))}
        </div>
      </nav>
    </header>
  )
}
