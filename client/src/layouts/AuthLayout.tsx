import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Spinner from '../components/ui/Spinner'

export default function AuthLayout() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (user) return <Navigate to="/dashboard" replace />

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12"
      style={{
        background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #ccfbf1 100%)',
      }}
    >
      {/* Decorative blobs */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-96 w-96 opacity-[0.07]"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#0d9488"
          d="M44.7,-62.3C56.8,-53.2,63.7,-37.6,67.2,-21.5C70.7,-5.4,70.8,11.2,64.6,25.1C58.4,39,45.9,50.2,31.8,57.4C17.7,64.6,2,67.8,-14.3,65.5C-30.6,63.2,-47.5,55.4,-58.3,42.7C-69.1,30,-73.8,12.4,-71.2,-3.9C-68.6,-20.2,-58.7,-35.2,-46.3,-44.4C-33.9,-53.6,-19,-57,-2.8,-53.7C13.4,-50.4,32.6,-71.4,44.7,-62.3Z"
          transform="translate(100 100)"
        />
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-16 h-72 w-72 opacity-[0.06]"
        viewBox="0 0 200 200"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#0d9488"
          d="M39.5,-51.2C50.3,-42.3,57.5,-29.1,60.8,-14.8C64.1,-0.5,63.5,14.9,57.1,27.6C50.7,40.3,38.5,50.3,24.6,56.5C10.7,62.7,-4.9,65.1,-19.3,61.2C-33.7,57.3,-46.9,47.1,-55.4,33.7C-63.9,20.3,-67.7,3.7,-64.3,-11.1C-60.9,-25.9,-50.3,-38.9,-37.8,-47.5C-25.3,-56.1,-10.9,-60.3,2.5,-63.3C15.9,-66.3,28.7,-60.1,39.5,-51.2Z"
          transform="translate(100 100)"
        />
      </svg>

      <div className="relative w-full max-w-md">
        {/* Brand header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 shadow-lg">
            <svg className="h-8 w-8 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"/>
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight" style={{ color: '#1e293b' }}>HealthBuddy</h1>
          <p className="mt-1.5 text-sm text-slate-500">Your personal health companion</p>
        </div>

        <Outlet />
      </div>
    </div>
  )
}
