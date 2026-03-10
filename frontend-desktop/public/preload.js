const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  file: {
    read: (path) => ipcRenderer.invoke('file:read', path),
    write: (path, content) => ipcRenderer.invoke('file:write', path, content),
    open: () => ipcRenderer.invoke('file:open'),
    openFolder: () => ipcRenderer.invoke('file:openFolder'),
    saveAs: (content) => ipcRenderer.invoke('file:saveAs', content),
    list: (folderPath) => ipcRenderer.invoke('file:list', folderPath),
    saveDialog: (defaultPath) => ipcRenderer.invoke('file:saveDialog', defaultPath),
    exportDialog: (defaultPath) => ipcRenderer.invoke('file:exportDialog', defaultPath),
    exists: (filePath) => ipcRenderer.invoke('file:exists', filePath),
    create: (filePath, isDirectory) => ipcRenderer.invoke('file:create', filePath, isDirectory),
    delete: (filePath) => ipcRenderer.invoke('file:delete', filePath),
    rename: (oldPath, newPath) => ipcRenderer.invoke('file:rename', oldPath, newPath)
  },
  export: {
    html: (htmlContent, filePath) => ipcRenderer.invoke('export:html', htmlContent, filePath)
  },
  window: {
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close')
  },
  shell: {
    openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url)
  }
});
