import { useAuth } from '../hooks/useAuth'
import { useAppointments } from '../hooks/useAppointments'
import { useMedications } from '../hooks/useMedications'
import NextAppointmentCard from '../components/dashboard/NextAppointmentCard'
import RecentHistoryList from '../components/dashboard/RecentHistoryList'
import DailyCheckCard from '../components/dashboard/DailyCheckCard'

export default function DashboardPage() {
  const { user } = useAuth()
  const { nextAppointment, appointments, isLoadingUpcoming, isLoading: isLoadingAppts } = useAppointments()
  const { todayMedications, isLoadingToday } = useMedications()

  return (
    <div className="space-y-8">
      {/* ── Greeting banner ── */}
      <div
        className="relative overflow-hidden rounded-2xl px-6 py-7 text-white"
        style={{
          background: 'linear-gradient(135deg, #0f766e 0%, #0d9488 60%, #14b8a6 100%)',
          boxShadow: '0 4px 24px 0 rgba(13,148,136,0.30)',
        }}
      >
        {/* Subtle inner blob */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -top-8 h-48 w-48 opacity-10"
          viewBox="0 0 200 200"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill="white"
            d="M44.7,-62.3C56.8,-53.2,63.7,-37.6,67.2,-21.5C70.7,-5.4,70.8,11.2,64.6,25.1C58.4,39,45.9,50.2,31.8,57.4C17.7,64.6,2,67.8,-14.3,65.5C-30.6,63.2,-47.5,55.4,-58.3,42.7C-69.1,30,-73.8,12.4,-71.2,-3.9C-68.6,-20.2,-58.7,-35.2,-46.3,-44.4C-33.9,-53.6,-19,-57,-2.8,-53.7C13.4,-50.4,32.6,-71.4,44.7,-62.3Z"
            transform="translate(100 100)"
          />
        </svg>
        <p className="relative text-teal-100 text-sm font-medium mb-1">
          {getGreeting()}
        </p>
        <h1 className="relative text-2xl font-extrabold tracking-tight">
          {user?.name?.split(' ')[0] ?? 'there'} 👋
        </h1>
        <p className="relative mt-1 text-sm text-teal-100/80">
          Here&apos;s your health snapshot for today.
        </p>
      </div>

      {/* ── Top cards ── */}
      <div className="grid gap-6 lg:grid-cols-2">
        <NextAppointmentCard appointment={nextAppointment} isLoading={isLoadingUpcoming} />
        <DailyCheckCard medications={todayMedications} isLoading={isLoadingToday} />
      </div>

      {/* ── Recent history ── */}
      <RecentHistoryList appointments={appointments} isLoading={isLoadingAppts} limit={5} />
    </div>
  )
}

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning,'
  if (hour < 17) return 'Good afternoon,'
  return 'Good evening,'
}
