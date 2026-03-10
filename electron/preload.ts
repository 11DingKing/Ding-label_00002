import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  file: {
    openFolder: () => ipcRenderer.invoke("file:openFolder"),
    list: (folderPath: string) => ipcRenderer.invoke("file:list", folderPath),
    read: (filePath: string) => ipcRenderer.invoke("file:read", filePath),
    write: (filePath: string, content: string) =>
      ipcRenderer.invoke("file:write", filePath, content),
    exists: (path: string) => ipcRenderer.invoke("file:exists", path),
    saveDialog: (defaultName?: string) =>
      ipcRenderer.invoke("file:saveDialog", defaultName),
    create: (path: string, isDirectory: boolean) =>
      ipcRenderer.invoke("file:create", path, isDirectory),
    delete: (path: string) => ipcRenderer.invoke("file:delete", path),
    rename: (oldPath: string, newPath: string) =>
      ipcRenderer.invoke("file:rename", oldPath, newPath),
    exportDialog: (defaultName?: string) =>
      ipcRenderer.invoke("file:exportDialog", defaultName),
  },
  window: {
    minimize: () => ipcRenderer.send("window:minimize"),
    maximize: () => ipcRenderer.invoke("window:maximize"),
    close: () => ipcRenderer.send("window:close"),
    isMaximized: () => ipcRenderer.invoke("window:isMaximized"),
  },
  export: {
    html: (content: string, filePath: string) =>
      ipcRenderer.invoke("export:html", content, filePath),
  },
  shell: {
    openExternal: (url: string) =>
      ipcRenderer.invoke("shell:openExternal", url),
  },
});
