/**
 * Electron API 全局类型声明
 */
export interface ElectronFileResult {
  fileName: string;
  filePath: string;
  isImage: boolean;
  data: string | null;
  size: number;
  mimeType: string;
}

export interface ElectronAPI {
  openFile: () => Promise<ElectronFileResult | null>;
  saveImage: (base64Data: string, fileName: string) => Promise<string | null>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
