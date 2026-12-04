import React, { createContext, useContext, useEffect, useState } from 'react'
import { translations, Language, defaultLanguage } from './translations'

interface TranslationContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined)

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(defaultLanguage)

  const t = (key: string): string => {
    const keys = key.split('.')
    let value: any = translations[language]
    for (const k of keys) {
      if (value === undefined) return key
      value = value[k]
    }
    return value || key
  }

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </TranslationContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(TranslationContext)
  if (context === undefined) {
    // Fallback for when context is not available
    const t = (key: string): string => key
    return { t, language: defaultLanguage, setLanguage: () => {} }
  }
  return context
}
