import { contextBridge, ipcRenderer } from 'electron'

const api = {
  // ── PDF ──
  descargarPdfDialog: (defaultName) => ipcRenderer.invoke('pdf:descargar-dialog', defaultName),
  guardarPdfNativo: (fileName, fileData) => ipcRenderer.invoke('pdf:guardar-nativo', fileName, fileData),

  // ── WORD ──
  generarWordEditable: (datos) => ipcRenderer.invoke('word:generar', datos),

  // ── ARCHIVOS LOCALES E IMÁGENES ──
  selectImage: () => ipcRenderer.invoke('file:select-image'),
  // Conservamos el lector de Base64 que creamos hace poco por si aún tienes fotos locales
  leerImagenBase64: (ruta) => ipcRenderer.invoke('leer-imagen-base64', ruta)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.api = api
}