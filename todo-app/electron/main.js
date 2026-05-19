const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

// 判断是否为开发环境
const isDev = process.env.NODE_ENV === 'development';

let mainWindow = null;

/**
 * 创建主窗口
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'Todo List',
    backgroundColor: '#030712',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // 移除默认菜单
  Menu.setApplicationMenu(null);

  // 加载页面
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
  }
}

// ====== 应用生命周期 ======

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ====== IPC 通信：文件上传 ======

/**
 * 打开文件选择对话框
 * 支持图片和文档格式
 */
ipcMain.handle('dialog:openFile', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: '选择文件',
    properties: ['openFile'],
    filters: [
      { name: '图片与文档', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'pdf', 'doc', 'docx', 'txt', 'md'] },
      { name: '所有文件', extensions: ['*'] },
    ],
  });

  if (canceled || filePaths.length === 0) {
    return null;
  }

  const filePath = filePaths[0];
  const fileBuffer = fs.readFileSync(filePath);
  const fileName = path.basename(filePath);
  const ext = path.extname(filePath).toLowerCase();

  // 图片类型判断
  const imageExts = ['.png', '.jpg', '.jpeg', '.gif', '.webp'];
  const isImage = imageExts.includes(ext);

  return {
    fileName,
    filePath,
    isImage,
    data: isImage ? fileBuffer.toString('base64') : null,
    size: fileBuffer.length,
    mimeType: isImage ? `image/${ext === '.jpg' ? 'jpeg' : ext.slice(1)}` : 'application/octet-stream',
  };
});

/**
 * 保存 base64 图片到本地文件
 */
ipcMain.handle('file:saveImage', async (_event, base64Data, fileName) => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: '保存图片',
    defaultPath: fileName,
    filters: [{ name: '图片', extensions: ['png', 'jpg', 'jpeg'] }],
  });

  if (canceled || !filePath) {
    return null;
  }

  const buffer = Buffer.from(base64Data, 'base64');
  fs.writeFileSync(filePath, buffer);
  return filePath;
});
