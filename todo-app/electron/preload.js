const { contextBridge, ipcRenderer } = require('electron');

/**
 * 预加载脚本 —— 安全地向渲染进程暴露 IPC API
 * 通过 contextBridge 保留 contextIsolation 安全性
 */
contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * 打开文件选择对话框
   * @returns {Promise<{fileName: string, filePath: string, isImage: boolean, data: string, size: number, mimeType: string} | null>}
   */
  openFile: () => ipcRenderer.invoke('dialog:openFile'),

  /**
   * 保存图片到本地
   * @param {string} base64Data
   * @param {string} fileName
   * @returns {Promise<string | null>}
   */
  saveImage: (base64Data, fileName) => ipcRenderer.invoke('file:saveImage', base64Data, fileName),
});
