export {};

declare global {
  interface Window {
    electronAPI: {
      file: {
        read: (
          path: string,
        ) => Promise<{ success: boolean; content?: string; error?: string }>;
        write: (
          path: string,
          content: string,
        ) => Promise<{ success: boolean; error?: string }>;
        open: () => Promise<{
          success: boolean;
          file?: { path: string; content: string; name: string };
          error?: string;
        }>;
        openFolder: () => Promise<{
          success: boolean;
          folder?: {
            path: string;
            files: Array<{ path: string; name: string }>;
          };
          error?: string;
        }>;
        saveAs: (
          content: string,
        ) => Promise<{ success: boolean; path?: string; error?: string }>;
        list: (folderPath: string) => Promise<{
          success: boolean;
          files?: Array<{
            path: string;
            name: string;
            isDirectory: boolean;
            extension: string;
          }>;
          error?: string;
        }>;
        saveDialog: (
          defaultPath?: string,
        ) => Promise<{ success: boolean; path?: string; error?: string }>;
        exportDialog: (
          defaultPath?: string,
        ) => Promise<{ success: boolean; path?: string; error?: string }>;
        exists: (
          filePath: string,
        ) => Promise<{ success: boolean; exists?: boolean; error?: string }>;
        create: (
          filePath: string,
          isDirectory?: boolean,
        ) => Promise<{ success: boolean; error?: string }>;
        delete: (
          filePath: string,
        ) => Promise<{ success: boolean; error?: string }>;
        rename: (
          oldPath: string,
          newPath: string,
        ) => Promise<{ success: boolean; error?: string }>;
      };
      export: {
        html: (
          htmlContent: string,
          filePath: string,
        ) => Promise<{ success: boolean; error?: string }>;
      };
      window: {
        isMaximized: () => Promise<{
          success: boolean;
          isMaximized?: boolean;
          error?: string;
        }>;
        minimize: () => Promise<{ success: boolean; error?: string }>;
        maximize: () => Promise<{ success: boolean; error?: string }>;
        close: () => Promise<{ success: boolean; error?: string }>;
      };
      shell: {
        openExternal: (url: string) => Promise<void>;
      };
    };
  }
}
