import { createContext, useContext } from 'react'

export const ContextoPlataforma = createContext(null)

export const usePlataforma = () => useContext(ContextoPlataforma)
