import { create } from 'zustand'
import type { FileItem, OpenFile } from '../types'

interface FileState {
  rootPath: string | null
  fileTree: FileItem[]
  openFiles: OpenFile[]
  activeFilePath: string | null
  expandedFolders: Set<string>
  
  setRootPath: (path: string | null) => void
  setFileTree: (tree: FileItem[]) => void
  addOpenFile: (file: OpenFile) => void
  closeFile: (path: string) => void
  setActiveFile: (path: string | null) => void
  updateFileContent: (path: string, content: string) => void
  markFileSaved: (path: string) => void
  toggleFolder: (path: string) => void
  expandFolder: (path: string) => void
  updateFileTreeNode: (path: string, children: FileItem[]) => void
  removeFromTree: (path: string) => void
  addToTree: (parentPath: string, item: FileItem) => void
  renameInTree: (oldPath: string, newPath: string, newName: string) => void
}

export const useFileStore = create<FileState>((set, get) => ({
  rootPath: null,
  fileTree: [],
  openFiles: [],
  activeFilePath: null,
  expandedFolders: new Set(),

  setRootPath: (path) => {
    set({ rootPath: path, fileTree: [], openFiles: [], activeFilePath: null, expandedFolders: new Set() })
  },

  setFileTree: (tree) => {
    set({ fileTree: tree })
  },

  addOpenFile: (file) => {
    const { openFiles } = get()
    const exists = openFiles.find((f) => f.path === file.path)
    if (!exists) {
      set({ openFiles: [...openFiles, file], activeFilePath: file.path })
    } else {
      set({ activeFilePath: file.path })
    }
  },

  closeFile: (path) => {
    const { openFiles, activeFilePath } = get()
    const newFiles = openFiles.filter((f) => f.path !== path)
    let newActive = activeFilePath
    
    if (activeFilePath === path) {
      const idx = openFiles.findIndex((f) => f.path === path)
      if (newFiles.length > 0) {
        newActive = newFiles[Math.min(idx, newFiles.length - 1)]?.path ?? null
      } else {
        newActive = null
      }
    }
    
    set({ openFiles: newFiles, activeFilePath: newActive })
  },

  setActiveFile: (path) => {
    set({ activeFilePath: path })
  },

  updateFileContent: (path, content) => {
    set((state) => ({
      openFiles: state.openFiles.map((f) =>
        f.path === path
          ? { ...f, content, isModified: content !== f.originalContent }
          : f
      )
    }))
  },

  markFileSaved: (path) => {
    set((state) => ({
      openFiles: state.openFiles.map((f) =>
        f.path === path
          ? { ...f, originalContent: f.content, isModified: false }
          : f
      )
    }))
  },

  toggleFolder: (path) => {
    set((state) => {
      const newSet = new Set(state.expandedFolders)
      if (newSet.has(path)) {
        newSet.delete(path)
      } else {
        newSet.add(path)
      }
      return { expandedFolders: newSet }
    })
  },

  expandFolder: (path) => {
    set((state) => {
      const newSet = new Set(state.expandedFolders)
      newSet.add(path)
      return { expandedFolders: newSet }
    })
  },

  updateFileTreeNode: (path, children) => {
    const updateNode = (items: FileItem[]): FileItem[] => {
      return items.map((item) => {
        if (item.path === path) {
          return { ...item, children }
        }
        if (item.children) {
          return { ...item, children: updateNode(item.children) }
        }
        return item
      })
    }
    
    set((state) => ({ fileTree: updateNode(state.fileTree) }))
  },

  removeFromTree: (path) => {
    const removeNode = (items: FileItem[]): FileItem[] => {
      return items
        .filter((item) => item.path !== path)
        .map((item) => {
          if (item.children) {
            return { ...item, children: removeNode(item.children) }
          }
          return item
        })
    }
    
    set((state) => ({ fileTree: removeNode(state.fileTree) }))
  },

  addToTree: (parentPath, item) => {
    const { rootPath, fileTree } = get()
    
    if (parentPath === rootPath) {
      const newTree = [...fileTree, item].sort((a, b) => {
        if (a.isDirectory && !b.isDirectory) return -1
        if (!a.isDirectory && b.isDirectory) return 1
        return a.name.localeCompare(b.name)
      })
      set({ fileTree: newTree })
      return
    }
    
    const addNode = (items: FileItem[]): FileItem[] => {
      return items.map((i) => {
        if (i.path === parentPath && i.children) {
          const newChildren = [...i.children, item].sort((a, b) => {
            if (a.isDirectory && !b.isDirectory) return -1
            if (!a.isDirectory && b.isDirectory) return 1
            return a.name.localeCompare(b.name)
          })
          return { ...i, children: newChildren }
        }
        if (i.children) {
          return { ...i, children: addNode(i.children) }
        }
        return i
      })
    }
    
    set((state) => ({ fileTree: addNode(state.fileTree) }))
  },

  renameInTree: (oldPath, newPath, newName) => {
    const renameNode = (items: FileItem[]): FileItem[] => {
      return items.map((item) => {
        if (item.path === oldPath) {
          return { ...item, path: newPath, name: newName }
        }
        if (item.children) {
          return { ...item, children: renameNode(item.children) }
        }
        return item
      })
    }
    
    set((state) => ({ fileTree: renameNode(state.fileTree) }))
  }
}))
