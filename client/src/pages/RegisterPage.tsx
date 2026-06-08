import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../hooks/useAuth'

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type FieldErrors = Partial<Record<'name' | 'email' | 'password', string>>

export default function RegisterPage() {
  const { register, isLoading } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [isDuplicate, setIsDuplicate] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setApiError(null)
    setFieldErrors({})
    setIsDuplicate(false)

    const result = registerSchema.safeParse({ name, email, password })
    if (!result.success) {
      const errors: FieldErrors = {}
      result.error.errors.forEach((err) => {
        const field = err.path[0] as keyof FieldErrors
        errors[field] = err.message
      })
      setFieldErrors(errors)
      return
    }

    try {
      await register(name, email, password)
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status
      const message =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        'Registration failed. Please try again.'
      if (status === 409) {
        setIsDuplicate(true)
        setFieldErrors({ email: message })
      } else {
        setApiError(message)
      }
    }
  }

  return (
    <div className="card">
      <h2 className="mb-6 text-xl font-extrabold text-navy-900 tracking-tight">Create your account</h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="name" className="label">
            Full name
          </label>
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`input-field ${fieldErrors.name ? 'border-red-400' : ''}`}
            placeholder="Alice Smith"
            aria-invalid={!!fieldErrors.name}
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="label">
            Email address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`input-field ${fieldErrors.email ? 'border-red-400' : ''}`}
            placeholder="you@example.com"
            aria-invalid={!!fieldErrors.email}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors.email}
              {isDuplicate && (
                <>
                  {' '}
                  <Link to="/login" className="font-medium text-primary-600 hover:underline">
                    Sign in instead?
                  </Link>
                </>
              )}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`input-field ${fieldErrors.password ? 'border-red-400' : ''}`}
            placeholder="At least 8 characters"
            aria-invalid={!!fieldErrors.password}
          />
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        {apiError && (
          <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 border border-red-200">
            {apiError}
          </div>
        )}

        <button type="submit" disabled={isLoading} className="btn-primary w-full">
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
