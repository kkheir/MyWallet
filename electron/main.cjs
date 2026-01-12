const path = require('path')
const { app, BrowserWindow, ipcMain } = require('electron')
const { promises: fs } = require('fs')

async function getDataFilePath() {
  const userDataDir = app.getPath('userData')
  return path.join(userDataDir, 'mywallet-data.json')
}

async function readProjects() {
  try {
    const filePath = await getDataFilePath()
    const raw = await fs.readFile(filePath, 'utf8')
    const parsed = JSON.parse(raw)
    const projects = parsed?.projects
    return Array.isArray(projects) ? projects : []
  } catch {
    return []
  }
}

async function writeProjects(projects) {
  const filePath = await getDataFilePath()
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  await fs.writeFile(filePath, JSON.stringify({ projects }, null, 2), 'utf8')
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  const startUrl = process.env.ELECTRON_START_URL
  if (startUrl) {
    win.loadURL(startUrl)
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }
}

app.whenReady().then(() => {
  ipcMain.handle('store:get', async () => {
    return readProjects()
  })

  ipcMain.handle('store:set', async (_event, projects) => {
    await writeProjects(projects)
    return true
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
