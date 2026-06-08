import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type {
  Appointment,
  AppointmentsListResponse,
  CreateAppointmentInput,
} from '../types'

const QUERY_KEY = ['appointments'] as const

export function useAppointments() {
  const qc = useQueryClient()

  const appointmentsQuery = useQuery<AppointmentsListResponse>({
    queryKey: QUERY_KEY,
    queryFn: () =>
      api.get<AppointmentsListResponse>('/appointments').then((r) => r.data),
  })

  const upcomingQuery = useQuery<Appointment | null>({
    queryKey: [...QUERY_KEY, 'upcoming'],
    queryFn: () =>
      api
        .get<Appointment | null>('/appointments/upcoming')
        .then((r) => r.data)
        .catch(() => null),
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateAppointmentInput) =>
      api.post<Appointment>('/appointments', data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateAppointmentInput> }) =>
      api.put<Appointment>(`/appointments/${id}`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/appointments/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  return {
    appointments: appointmentsQuery.data?.appointments ?? [],
    total: appointmentsQuery.data?.total ?? 0,
    isLoading: appointmentsQuery.isLoading,
    error: appointmentsQuery.error ? String(appointmentsQuery.error) : null,
    nextAppointment: upcomingQuery.data ?? null,
    isLoadingUpcoming: upcomingQuery.isLoading,
    createAppointment: (data: CreateAppointmentInput) => createMutation.mutateAsync(data),
    updateAppointment: (id: string, data: Partial<CreateAppointmentInput>) =>
      updateMutation.mutateAsync({ id, data }),
    deleteAppointment: (id: string) => deleteMutation.mutateAsync(id),
  }
}
