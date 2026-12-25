import { create } from 'zustand'

interface AuthStore {
  token: string | null
  login: (username: string, password: string) => boolean
  logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: null,
  login: (username, password) => {
    // Demo credentials only; this does not authenticate with a server.
    if (username !== 'demo' || password !== 'study123') return false

    set({ token: 'studytask-demo-token' })
    return true
  },
  logout: () => set({ token: null }),
}))
