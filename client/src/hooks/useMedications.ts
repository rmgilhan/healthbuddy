import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import type { Medication, TodayMedication, CreateMedicationInput } from '../types'

const QUERY_KEY = ['medications'] as const

export function useMedications() {
  const qc = useQueryClient()

  const medicationsQuery = useQuery<Medication[]>({
    queryKey: QUERY_KEY,
    queryFn: () =>
      api.get<{ medications: Medication[] }>('/medications').then((r) => r.data.medications ?? r.data),
  })

  const todayQuery = useQuery<TodayMedication[]>({
    queryKey: [...QUERY_KEY, 'today'],
    queryFn: () =>
      api
        .get<{ medications: TodayMedication[] }>('/medications/today')
        .then((r) => r.data.medications ?? r.data),
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateMedicationInput) =>
      api.post<Medication>('/medications', data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateMedicationInput> }) =>
      api.put<Medication>(`/medications/${id}`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/medications/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  // Optimistic toggle — update cache immediately, revert on error (Property 6)
  const toggleMutation = useMutation({
    mutationFn: ({ id }: { id: string; isActive: boolean }) =>
      api.patch(`/medications/${id}/toggle`),
    onMutate: async ({ id, isActive }) => {
      await qc.cancelQueries({ queryKey: QUERY_KEY })
      const previous = qc.getQueryData<Medication[]>(QUERY_KEY)
      qc.setQueryData<Medication[]>(QUERY_KEY, (old) =>
        old?.map((m) => (m._id === id ? { ...m, isActive } : m)) ?? [],
      )
      return { previous }
    },
    onError: (_err, _vars, context) => {
      // Revert optimistic update on failure
      if (context?.previous) {
        qc.setQueryData(QUERY_KEY, context.previous)
      }
    },
    onSettled: () => qc.invalidateQueries({ queryKey: QUERY_KEY }),
  })

  return {
    medications: medicationsQuery.data ?? [],
    todayMedications: todayQuery.data ?? [],
    isLoading: medicationsQuery.isLoading,
    isLoadingToday: todayQuery.isLoading,
    error: medicationsQuery.error ? String(medicationsQuery.error) : null,
    createMedication: (data: CreateMedicationInput) => createMutation.mutateAsync(data),
    updateMedication: (id: string, data: Partial<CreateMedicationInput>) =>
      updateMutation.mutateAsync({ id, data }),
    deleteMedication: (id: string) => deleteMutation.mutateAsync(id),
    toggleActive: (id: string, isActive: boolean) => toggleMutation.mutateAsync({ id, isActive }),
  }
}
