import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { writeFileSync, readFileSync, existsSync } from 'fs'
import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater' 

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    autoHideMenuBar: true,
    frame: true,
    titleBarStyle: 'default',
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.audittech')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Nota: Hemos eliminado initDatabase() y todos los manejadores de auth/auditorias 
  // porque ahora Supabase maneja los datos directamente desde React (Frontend).

  // ── PDF ───────────────────────────────────────────────────────────────
  ipcMain.handle('pdf:descargar-dialog', async (_, defaultName) => {
    const { filePath } = await dialog.showSaveDialog({
      defaultPath: defaultName || 'informe-auditoria.pdf',
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    })
    return filePath || null
  })

  ipcMain.handle('pdf:guardar-nativo', async (_, fileName, fileData) => {
    const { filePath } = await dialog.showSaveDialog({
      defaultPath: fileName || 'informe-auditoria.pdf',
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    })
    if (filePath) {
      writeFileSync(filePath, Buffer.from(fileData))
      return filePath
    }
    return null
  })

  // ── Word (Manejador de Plantillas) ─────────────────────────────────────
  ipcMain.handle('word:generar', async (event, datos) => {
    try {
      let templatePath = ''
      if (is.dev) {
         templatePath = join(__dirname, '../../resources/plantilla.docx')
      } else {
         templatePath = join(process.resourcesPath, 'plantilla.docx')
      }

      const content = readFileSync(templatePath, 'binary')
      const zip = new PizZip(content)
      
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        nullGetter: () => ''
      })

      doc.render(datos)
      
      const buf = doc.getZip().generate({ type: 'nodebuffer' })
      const nombreLimpio = datos.organizacion ? datos.organizacion.replace(/\s+/g, '_') : 'Auditoria'

      const { canceled, filePath } = await dialog.showSaveDialog({
        title: 'Guardar Informe Editable',
        defaultPath: `Informe_${nombreLimpio}.docx`,
        filters: [{ name: 'Documentos de Word', extensions: ['docx'] }]
      })

      if (canceled || !filePath) return { success: false, cancelado: true }

      writeFileSync(filePath, buf)
      return { success: true, path: filePath }

    } catch (error) {
      console.error('Error generando Word:', error)
      return { success: false, error: error.message }
    }
  })

  // ── Archivos / Imágenes Locales ─────────────────────────────────────────
  ipcMain.handle('file:select-image', async () => {
    const { filePaths } = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Imágenes', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] }]
    })
    return filePaths?.[0] || null
  })

  // Lector Base64 para fotografías locales de evidencia física (Sección 4)
  ipcMain.handle('leer-imagen-base64', async (_event, filePath) => {
    try {
      if (!filePath || !existsSync(filePath)) return null

      const buffer = readFileSync(filePath)
      const ext = filePath.split('.').pop().toLowerCase()
      const mimeMap = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp',
        gif: 'image/gif'
      }
      const mime = mimeMap[ext] || 'image/jpeg'

      return `data:${mime};base64,${buffer.toString('base64')}`
    } catch (error) {
      console.error('Error leyendo imagen:', error)
      return null
    }
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})