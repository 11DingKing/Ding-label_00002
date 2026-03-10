"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  file: {
    openFolder: () => electron.ipcRenderer.invoke("file:openFolder"),
    list: (folderPath) => electron.ipcRenderer.invoke("file:list", folderPath),
    read: (filePath) => electron.ipcRenderer.invoke("file:read", filePath),
    write: (filePath, content) => electron.ipcRenderer.invoke("file:write", filePath, content),
    exists: (path) => electron.ipcRenderer.invoke("file:exists", path),
    saveDialog: (defaultName) => electron.ipcRenderer.invoke("file:saveDialog", defaultName),
    create: (path, isDirectory) => electron.ipcRenderer.invoke("file:create", path, isDirectory),
    delete: (path) => electron.ipcRenderer.invoke("file:delete", path),
    rename: (oldPath, newPath) => electron.ipcRenderer.invoke("file:rename", oldPath, newPath),
    exportDialog: (defaultName) => electron.ipcRenderer.invoke("file:exportDialog", defaultName)
  },
  window: {
    minimize: () => electron.ipcRenderer.send("window:minimize"),
    maximize: () => electron.ipcRenderer.invoke("window:maximize"),
    close: () => electron.ipcRenderer.send("window:close"),
    isMaximized: () => electron.ipcRenderer.invoke("window:isMaximized")
  },
  export: {
    html: (content, filePath) => electron.ipcRenderer.invoke("export:html", content, filePath)
  },
  shell: {
    openExternal: (url) => electron.ipcRenderer.invoke("shell:openExternal", url)
  }
});
//# sourceMappingURL=preload.js.map
