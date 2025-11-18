import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { extname, join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { readFileSync, writeFileSync } from 'fs'

var mainWindow:BrowserWindow 
function createWindow(): void {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 900,
    height: 800,
    minHeight:800,
    minWidth:900,
    title:'Texture Editor', 
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
            // 允许渲染进程使用 Node.js API（关键）
      nodeIntegration: true,
      // 关闭上下文隔离（允许直接访问 Node 模块）
      contextIsolation: false,
      // 开发环境可关闭 webSecurity（避免本地资源限制，生产环境不建议）
      webSecurity: false 
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))


  ipcMain.handle("select-image",async (_:any,options)=>{
    options.defaultPath = app.getPath('downloads')
    const result = await dialog.showOpenDialog(mainWindow,options)
    if (result.canceled) return null; // 用户取消选择
    return result.filePaths; // 返回选中的文件路径数组
  })

  ipcMain.handle("read-image-file",async (_:any,filePath:string)=>{
    try {
      // 读取文件二进制数据
      const buffer = readFileSync(filePath);
      // 转为base64格式（dataURL）
      const base64 = buffer.toString('base64');
      // 获取文件MIME类型（如image/jpeg）
      const ext = extname(filePath).toLowerCase();
      const mimeType = `image/${ext === '.png' ? 'png' : 'jpeg'}`; // 简化处理，可扩展更多类型
      return `data:${mimeType};base64,${base64}`;
    } catch (err) {
      console.error('读取图片失败:', err);
      return null;
    }
  })

  ipcMain.handle("select-folder",async (_:any,__:any)=> {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: '选择保存文件夹', // 对话框标题
      properties: ['openDirectory'], // 关键：指定选择文件夹
      defaultPath: app.getPath('downloads') // 默认打开桌面（可选）
    })

    // 若用户取消选择，返回空数组；否则返回选中的文件夹路径数组
    return result.canceled ? [] : result.filePaths
  })


  ipcMain.handle("save-image",async (_,option,dataUrl)=>{

    try {
      const name = join(option.path,option.fileName + ".png")
       const regex = new RegExp(`^data:image\\/${option.type};base64,`);
      // 处理 DataURL 为 Buffer
      const base64Data = dataUrl.replace(regex, '');
      const buffer = Buffer.from(base64Data, 'base64')
      writeFileSync(name, buffer)
      return true
    } catch (error) {
      return false
    }
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})




// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
