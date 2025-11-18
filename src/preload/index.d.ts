import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      selectImage: (options: any) => Promise<string[]>;
      readImageFile: (filepath: any) => Promise<string>
      selectFolder:(options: any) => Promise<string[]>;
      saveImage:(options: {
        path:string,fileName:string,
        type:'png' | 'jpg' | 'jpeg'
      },dataUrl:string) => Promise<boolean>;
    }
  }
}
