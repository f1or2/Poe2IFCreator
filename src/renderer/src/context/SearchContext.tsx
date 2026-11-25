import { createContext, useContext } from 'react'

export const SearchContext = createContext<string>('')

export const useSearchQuery = (): string => useContext(SearchContext)
