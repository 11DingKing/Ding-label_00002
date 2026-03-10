export interface FileItem {
  name: string;
  path: string;
  isDirectory: boolean;
  extension: string;
  children?: FileItem[];
  expanded?: boolean;
}

export interface ElectronFileAPI {
  openFolder: () => Promise<string | null>;
  list: (folderPath: string) => Promise<FileItem[]>;
  read: (
    filePath: string,
  ) => Promise<{ success: boolean; content?: string; error?: string }>;
  write: (
    filePath: string,
    content: string,
  ) => Promise<{ success: boolean; error?: string }>;
  exists: (path: string) => Promise<boolean>;
  saveDialog: (defaultName?: string) => Promise<string | null>;
  create: (
    path: string,
    isDirectory: boolean,
  ) => Promise<{ success: boolean; error?: string }>;
  delete: (path: string) => Promise<{ success: boolean; error?: string }>;
  rename: (
    oldPath: string,
    newPath: string,
  ) => Promise<{ success: boolean; error?: string }>;
  exportDialog: (defaultName?: string) => Promise<string | null>;
}

export interface ElectronShellAPI {
  openExternal: (url: string) => Promise<void>;
}

export interface ElectronWindowAPI {
  minimize: () => void;
  maximize: () => Promise<void>;
  close: () => void;
  isMaximized: () => Promise<boolean>;
}

export interface ElectronExportAPI {
  html: (
    content: string,
    filePath: string,
  ) => Promise<{ success: boolean; error?: string }>;
}

export interface ElectronAPI {
  file: ElectronFileAPI;
  window: ElectronWindowAPI;
  export: ElectronExportAPI;
  shell: ElectronShellAPI;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
