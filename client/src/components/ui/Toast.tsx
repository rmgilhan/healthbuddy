import { useEffect } from 'react'
import { CheckCircle, XCircle, X } from 'lucide-react'

export type ToastType = 'success' | 'error'

interface ToastProps {
  message: string
  type: ToastType
  onClose: () => void
  duration?: number // ms, default 4000
}

export default function Toast({ message, type, onClose, duration = 4000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [onClose, duration])

  const isSuccess = type === 'success'

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg text-sm font-medium ${
        isSuccess
          ? 'bg-teal-50 text-teal-800 border border-teal-200'
          : 'bg-red-50 text-red-800 border border-red-200'
      }`}
    >
      {isSuccess ? (
        <CheckCircle className="h-5 w-5 shrink-0 text-teal-600" />
      ) : (
        <XCircle className="h-5 w-5 shrink-0 text-red-600" />
      )}
      <span className="flex-1">{message}</span>
      <button
        onClick={onClose}
        aria-label="Dismiss notification"
        className="ml-2 rounded p-0.5 opacity-60 hover:opacity-100 transition-opacity"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
