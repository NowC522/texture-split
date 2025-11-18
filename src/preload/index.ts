import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  selectImage:(options)=>ipcRenderer.invoke("select-image",options),
  readImageFile:(filepath)=>ipcRenderer.invoke("read-image-file",filepath),
  selectFolder:(options)=>ipcRenderer.invoke("select-folder",options),
  saveImage:(options,dataUrl:string)=>ipcRenderer.invoke("save-image",options,dataUrl)
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
