"use strict";
const electron = require("electron");
const path = require("node:path");
const fs = require("node:fs/promises");
process.env.ELECTRON_DISABLE_SECURITY_WARNINGS = "true";
let mainWindow = null;
function createWindow() {
  mainWindow = new electron.BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    frame: true,
    titleBarStyle: "default",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false
    }
  });
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}
electron.ipcMain.handle("file:openFolder", async () => {
  const result = await electron.dialog.showOpenDialog(mainWindow, {
    properties: ["openDirectory"]
  });
  return result.canceled ? null : result.filePaths[0];
});
electron.ipcMain.handle("file:list", async (_, folderPath) => {
  const files = await fs.readdir(folderPath, { withFileTypes: true });
  return files.filter((file) => file.isDirectory() || file.name.endsWith(".md")).map((file) => ({
    name: file.name,
    path: path.join(folderPath, file.name),
    isDirectory: file.isDirectory(),
    extension: file.isDirectory() ? "" : path.extname(file.name).slice(1)
  }));
});
electron.ipcMain.handle("file:read", async (_, filePath) => {
  try {
    const content = await fs.readFile(filePath, "utf-8");
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle("file:write", async (_, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, "utf-8");
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle("file:exists", async (_, path2) => {
  try {
    await fs.access(path2);
    return true;
  } catch {
    return false;
  }
});
electron.ipcMain.handle(
  "file:saveDialog",
  async (_, defaultName = "untitled.md") => {
    const result = await electron.dialog.showSaveDialog(mainWindow, {
      defaultPath: defaultName,
      filters: [{ name: "Markdown Files", extensions: ["md"] }]
    });
    return result.canceled ? null : result.filePath;
  }
);
electron.ipcMain.handle(
  "file:create",
  async (_, filePath, isDirectory) => {
    try {
      if (isDirectory) {
        await fs.mkdir(filePath, { recursive: true });
      } else {
        await fs.writeFile(filePath, "", "utf-8");
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
);
electron.ipcMain.handle("file:delete", async (_, filePath) => {
  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) {
      await fs.rm(filePath, { recursive: true, force: true });
    } else {
      await fs.unlink(filePath);
    }
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle("file:rename", async (_, oldPath, newPath) => {
  try {
    await fs.rename(oldPath, newPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle(
  "file:exportDialog",
  async (_, defaultName = "export.html") => {
    const result = await electron.dialog.showSaveDialog(mainWindow, {
      defaultPath: defaultName,
      filters: [{ name: "HTML Files", extensions: ["html"] }]
    });
    return result.canceled ? null : result.filePath;
  }
);
electron.ipcMain.on("window:minimize", () => {
  mainWindow == null ? void 0 : mainWindow.minimize();
});
electron.ipcMain.handle("window:maximize", async () => {
  if (mainWindow == null ? void 0 : mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow == null ? void 0 : mainWindow.maximize();
  }
});
electron.ipcMain.on("window:close", () => {
  mainWindow == null ? void 0 : mainWindow.close();
});
electron.ipcMain.handle("window:isMaximized", async () => {
  return (mainWindow == null ? void 0 : mainWindow.isMaximized()) ?? false;
});
electron.ipcMain.handle("export:html", async (_, content, filePath) => {
  try {
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Exported Document</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 2rem; max-width: 800px; margin: 0 auto; }
    h1, h2, h3 { color: #333; }
    p { line-height: 1.6; }
    code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
    pre { background: #f4f4f4; padding: 1rem; border-radius: 5px; overflow-x: auto; }
  </style>
</head>
<body>
${content}
</body>
</html>`;
    await fs.writeFile(filePath, htmlContent, "utf-8");
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});
electron.ipcMain.handle("shell:openExternal", async (_, url) => {
  const { shell } = require("electron");
  await shell.openExternal(url);
});
electron.app.whenReady().then(() => {
  createWindow();
  electron.app.on("activate", () => {
    if (mainWindow === null) {
      createWindow();
    }
  });
});
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
  }
});
//# sourceMappingURL=main.js.map
