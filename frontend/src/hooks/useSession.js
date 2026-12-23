import { createContext, useContext } from 'react'

/** { user, setUser, logOut }: provided by App. */
export const SessionContext = createContext(null)
export const useSession = () => useContext(SessionContext)
