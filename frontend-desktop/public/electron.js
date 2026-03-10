const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");
const path = require("path");
const fs = require("fs/promises");
const isDev = require("electron-is-dev");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
    titleBarStyle: "hiddenInset",
  });

  const startUrl = isDev
    ? "http://localhost:3000"
    : `file://${path.join(__dirname, "../build/index.html")}`;

  mainWindow.loadURL(startUrl);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// IPC Handlers
ipcMain.handle("file:read", async (_, filePath) => {
  try {
    const content = await fs.readFile(filePath, "utf-8");
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:write", async (_, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, "utf-8");
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:open", async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openFile"],
      filters: [
        { name: "Markdown Files", extensions: ["md", "markdown", "txt"] },
      ],
    });

    if (!result.canceled && result.filePaths.length > 0) {
      const filePath = result.filePaths[0];
      const content = await fs.readFile(filePath, "utf-8");
      const name = path.basename(filePath);
      return { success: true, file: { path: filePath, content, name } };
    }
    return { success: false, error: "Cancelled" };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:openFolder", async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ["openDirectory"],
    });

    if (!result.canceled && result.filePaths.length > 0) {
      const folderPath = result.filePaths[0];
      const files = await fs.readdir(folderPath, { withFileTypes: true });
      const mdFiles = files
        .filter((f) => f.isFile() && /\.(md|markdown|txt)$/i.test(f.name))
        .map((f) => ({ path: path.join(folderPath, f.name), name: f.name }));

      return { success: true, folder: { path: folderPath, files: mdFiles } };
    }
    return { success: false, error: "Cancelled" };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:saveAs", async (_, content) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      filters: [{ name: "Markdown Files", extensions: ["md", "markdown"] }],
    });

    if (!result.canceled && result.filePath) {
      await fs.writeFile(result.filePath, content, "utf-8");
      return { success: true, path: result.filePath };
    }
    return { success: false, error: "Cancelled" };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("shell:openExternal", async (_, url) => {
  await shell.openExternal(url);
});

// 新增缺失的 IPC 处理器
ipcMain.handle("file:list", async (_, folderPath) => {
  try {
    const files = await fs.readdir(folderPath, { withFileTypes: true });
    const fileTree = files
      .filter((f) => !f.isFile() || /\.(md|markdown|txt)$/i.test(f.name))
      .map((f) => ({
        name: f.name,
        path: path.join(folderPath, f.name),
        isDirectory: f.isDirectory(),
        extension: f.isDirectory() ? "" : path.extname(f.name).toLowerCase()
      }));
    return { success: true, files: fileTree };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:saveDialog", async (_, defaultPath) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath,
      filters: [{ name: "Markdown Files", extensions: ["md", "markdown"] }],
    });
    if (!result.canceled && result.filePath) {
      return { success: true, path: result.filePath };
    }
    return { success: false, error: "Cancelled" };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:exportDialog", async (_, defaultPath) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath,
      filters: [{ name: "HTML Files", extensions: ["html", "htm"] }],
    });
    if (!result.canceled && result.filePath) {
      return { success: true, path: result.filePath };
    }
    return { success: false, error: "Cancelled" };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:exists", async (_, filePath) => {
  try {
    await fs.access(filePath);
    return { success: true, exists: true };
  } catch (error) {
    return { success: true, exists: false };
  }
});

ipcMain.handle("file:create", async (_, filePath, isDirectory) => {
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
});

ipcMain.handle("file:delete", async (_, filePath) => {
  try {
    await fs.rm(filePath, { recursive: true, force: true });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("file:rename", async (_, oldPath, newPath) => {
  try {
    await fs.rename(oldPath, newPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("export:html", async (_, htmlContent, filePath) => {
  try {
    await fs.writeFile(filePath, htmlContent, "utf-8");
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("window:isMaximized", async () => {
  return { success: true, isMaximized: mainWindow.isMaximized() };
});

ipcMain.handle("window:minimize", async () => {
  mainWindow.minimize();
  return { success: true };
});

ipcMain.handle("window:maximize", async () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
  return { success: true };
});

ipcMain.handle("window:close", async () => {
  mainWindow.close();
  return { success: true };
});

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  }
});
