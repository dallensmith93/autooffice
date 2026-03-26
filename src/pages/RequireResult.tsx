import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAppState } from '../app/AppStateContext'

export function RequireResult({ children }: { children: ReactNode }) {
  const { result } = useAppState()
  if (!result) return <Navigate to="/intake/review" replace />
  return children
}
