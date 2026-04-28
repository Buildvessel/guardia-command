'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { signIn } from '@/lib/firebase/auth'
import { useAuth } from '@/lib/hooks/useAuth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/dashboard')
    }
  }, [user, authLoading, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn(email.trim(), password)
      router.replace('/dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Sign in failed'
      if (message.includes('invalid-credential') || message.includes('wrong-password') || message.includes('user-not-found')) {
        setError('Invalid email or password.')
      } else if (message.includes('too-many-requests')) {
        setError('Too many attempts. Try again later.')
      } else {
        setError('Sign in failed. Check your credentials.')
      }
    } finally {
      setLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0c10] flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-white/10 border-t-white/40 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0c10] flex flex-col items-center justify-center px-4">
      {/* Subtle background grid */}
      <div
        className="fixed inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#FF4A5C]/10 border border-[#FF4A5C]/20 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M8 1.5L2 4v5c0 3.31 2.67 5.74 6 6.5 3.33-.76 6-3.19 6-6.5V4L8 1.5Z"
                  fill="#FF4A5C"
                  opacity="0.8"
                />
              </svg>
            </div>
            <div>
              <div className="text-[#f5f5f7] text-sm font-semibold tracking-wide leading-none">GUARDIA</div>
              <div className="text-white/30 text-[10px] font-mono uppercase tracking-widest mt-0.5">COMMAND</div>
            </div>
          </div>
          <p className="text-white/25 text-xs font-mono text-center">Authorised operators only</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label htmlFor="email" className="block text-white/40 text-[10px] font-mono uppercase tracking-widest mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              placeholder="operator@organisation.com"
              className="w-full bg-white/[0.04] border border-white/[0.09] hover:border-white/[0.15] focus:border-white/30 rounded-lg px-4 py-3 text-[#f5f5f7] text-sm font-mono placeholder-white/20 outline-none transition-colors disabled:opacity-50"
              aria-label="Email address"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-white/40 text-[10px] font-mono uppercase tracking-widest mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              placeholder="••••••••"
              className="w-full bg-white/[0.04] border border-white/[0.09] hover:border-white/[0.15] focus:border-white/30 rounded-lg px-4 py-3 text-[#f5f5f7] text-sm font-mono placeholder-white/20 outline-none transition-colors disabled:opacity-50"
              aria-label="Password"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-[#FF4A5C]/[0.08] border border-[#FF4A5C]/20 rounded-lg px-3 py-2.5" role="alert">
              <div className="w-1 h-1 rounded-full bg-[#FF4A5C] flex-shrink-0" />
              <p className="text-[#FF4A5C]/80 text-xs font-mono">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !email || !password}
            className="w-full py-3 mt-2 bg-white/[0.06] hover:bg-white/[0.09] border border-white/[0.12] hover:border-white/[0.2] text-[#f5f5f7] text-xs font-mono uppercase tracking-widest rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-3.5 h-3.5 border border-white/20 border-t-white/60 rounded-full animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Footer note */}
        <p className="text-white/15 text-[10px] font-mono text-center mt-8 leading-relaxed">
          Access is restricted to authorised operators.<br />
          Contact your organisation administrator for credentials.
        </p>
      </div>
    </div>
  )
}
