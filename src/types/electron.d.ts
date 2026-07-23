export interface ConsoleLine {
  type: 'stdout' | 'stderr' | 'system';
  text: string;
}

export interface IElectronAPI {
  selectFolder: () => Promise<string | null>;
  readDirectory: (dirPath: string) => Promise<any[]>;
  readFile: (filePath: string) => Promise<string>;
  writeFile: (filePath: string, content: string) => Promise<boolean>;
  createFile: (filePath: string) => Promise<boolean>;
  createDirectory: (dirPath: string) => Promise<boolean>;

  runCode: (pythonPath: string, scriptPath: string) => void;
  stopCode: () => void;
  onConsoleData: (callback: (data: ConsoleLine) => void) => () => void;
  onClearConsole: (callback: () => void) => () => void;

  detectInterpreters: (projectPath: string) => Promise<string[]>;
  getPipPackages: (pythonPath: string) => Promise<any[]>;
  setSelectedInterpreter: (pythonPath: string) => void;
}

declare global {
  interface Window {
    electronAPI: IElectronAPI;
  }
}

export {};