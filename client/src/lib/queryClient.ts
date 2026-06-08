import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000, // 60 seconds — reduces redundant network requests
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
