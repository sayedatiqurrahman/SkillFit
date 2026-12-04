import { createContext, useContext } from 'react'
import useFetch from '../hooks/useFetch'
import { CATEGORIES as FALLBACK } from '../data/content'

const CategoriesContext = createContext(FALLBACK)

export function CategoriesProvider({ children }) {
  const { data } = useFetch('/categories')
  const value = data?.categories?.length ? data.categories : FALLBACK
  return <CategoriesContext.Provider value={value}>{children}</CategoriesContext.Provider>
}

export const useCategories = () => useContext(CategoriesContext)