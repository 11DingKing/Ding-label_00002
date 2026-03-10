export interface FileItem {
  name: string
  path: string
  isDirectory: boolean
  extension: string
  children?: FileItem[]
  expanded?: boolean
}

export interface OpenFile {
  path: string
  name: string
  content: string
  originalContent: string
  isModified: boolean
}

export interface EditorSettings {
  fontSize: number
  tabSize: number
  wordWrap: boolean
  lineNumbers: boolean
  autoSave: boolean
  autoSaveDelay: number
}

export interface AppSettings {
  theme: 'light' | 'dark'
  sidebarWidth: number
  previewMode: 'split' | 'preview' | 'editor'
  editor: EditorSettings
  recentFolders: string[]
}

export type ThemeMode = 'light' | 'dark'
export type PreviewMode = 'split' | 'preview' | 'editor'
