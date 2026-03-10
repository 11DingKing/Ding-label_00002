import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AppSettings, ThemeMode, PreviewMode } from '../types'

interface SettingsState {
  settings: AppSettings
  setTheme: (theme: ThemeMode) => void
  toggleTheme: () => void
  setPreviewMode: (mode: PreviewMode) => void
  setSidebarWidth: (width: number) => void
  setEditorFontSize: (size: number) => void
  setAutoSave: (enabled: boolean) => void
  addRecentFolder: (path: string) => void
}

const defaultSettings: AppSettings = {
  theme: 'light',
  sidebarWidth: 260,
  previewMode: 'split',
  editor: {
    fontSize: 14,
    tabSize: 2,
    wordWrap: true,
    lineNumbers: true,
    autoSave: true,
    autoSaveDelay: 1000
  },
  recentFolders: []
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: defaultSettings,

      setTheme: (theme) => {
        set((state) => ({
          settings: { ...state.settings, theme }
        }))
      },

      toggleTheme: () => {
        const current = get().settings.theme
        set((state) => ({
          settings: { ...state.settings, theme: current === 'light' ? 'dark' : 'light' }
        }))
      },

      setPreviewMode: (mode) => {
        set((state) => ({
          settings: { ...state.settings, previewMode: mode }
        }))
      },

      setSidebarWidth: (width) => {
        set((state) => ({
          settings: { ...state.settings, sidebarWidth: width }
        }))
      },

      setEditorFontSize: (size) => {
        set((state) => ({
          settings: {
            ...state.settings,
            editor: { ...state.settings.editor, fontSize: size }
          }
        }))
      },

      setAutoSave: (enabled) => {
        set((state) => ({
          settings: {
            ...state.settings,
            editor: { ...state.settings.editor, autoSave: enabled }
          }
        }))
      },

      addRecentFolder: (path) => {
        set((state) => {
          const folders = state.settings.recentFolders.filter((f) => f !== path)
          folders.unshift(path)
          return {
            settings: {
              ...state.settings,
              recentFolders: folders.slice(0, 10)
            }
          }
        })
      }
    }),
    {
      name: 'markdown-desktop-settings'
    }
  )
)
