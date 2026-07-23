import { create } from 'zustand';

export interface FileItem {
  name: string;
  path: string;
  content: string;
}

interface EditorState {
  allFiles: FileItem[];
  openTabs: FileItem[];
  activeFile: FileItem | null;
  fileContent: string;
  createVirtualFile: (name: string, content: string) => void;
  deleteVirtualFile: (name: string) => void;
  closeFile: (name: string) => void;
  openFile: (file: FileItem) => void;
  setActiveFile: (file: FileItem | null) => void;
  setFileContent: (content: string) => void;
  renameFile: (oldName: string, newName: string) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  allFiles: [
    { name: 'main.py', path: 'main.py', content: "print('Hello World from Web IDE!')\n" }
  ],
  openTabs: [
    { name: 'main.py', path: 'main.py', content: "print('Hello World from Web IDE!')\n" }
  ],
  activeFile: { name: 'main.py', path: 'main.py', content: "print('Hello World from Web IDE!')\n" },
  fileContent: "print('Hello World from Web IDE!')\n",

  createVirtualFile: (name, content) => set((state) => {
    const exists = state.allFiles.some(f => f.name === name);
    if (exists) {
      (globalThis as any).alert("File with this name already exists!");
      return {};
    }
    const newFile = { name, path: name, content };
    return {
      allFiles: [...state.allFiles, newFile],
      openTabs: [...state.openTabs, newFile],
      activeFile: newFile,
      fileContent: content
    };
  }),

  renameFile: (oldName, newName) => {
    if (!newName.trim() || oldName === newName) return;

    set((state) => ({
      allFiles: state.allFiles.map((f) =>
        f.name === oldName ? { ...f, name: newName, path: newName } : f
      ),
      openTabs: state.openTabs.map((t) =>
        t.name === oldName ? { ...t, name: newName, path: newName } : t
      ),
      activeFile:
        state.activeFile?.name === oldName
          ? { ...state.activeFile, name: newName, path: newName }
          : state.activeFile,
    }));
  },

  deleteVirtualFile: (name) => set((state) => {
    const nextAllFiles = state.allFiles.filter(f => f.name !== name);
    const nextOpenTabs = state.openTabs.filter(f => f.name !== name);
    let nextActiveFile = state.activeFile;
    if (state.activeFile?.name === name) {
      nextActiveFile = nextOpenTabs.length > 0 ? nextOpenTabs[nextOpenTabs.length - 1] : null;
    }
    return {
      allFiles: nextAllFiles,
      openTabs: nextOpenTabs,
      activeFile: nextActiveFile,
      fileContent: nextActiveFile ? nextActiveFile.content : ''
    };
  }),

  closeFile: (name) => set((state) => {
    const nextOpenTabs = state.openTabs.filter(f => f.name !== name);
    let nextActiveFile = state.activeFile;
    if (state.activeFile?.name === name) {
      nextActiveFile = nextOpenTabs.length > 0 ? nextOpenTabs[nextOpenTabs.length - 1] : null;
    }
    return {
      openTabs: nextOpenTabs,
      activeFile: nextActiveFile,
      fileContent: nextActiveFile ? nextActiveFile.content : ''
    };
  }),

  openFile: (file) => set((state) => {
    const tabExists = state.openTabs.some(t => t.name === file.name);
    const nextOpenTabs = tabExists ? state.openTabs : [...state.openTabs, file];
    return {
      openTabs: nextOpenTabs,
      activeFile: file,
      fileContent: file.content
    };
  }),

  setActiveFile: (file) => set((state) => {
    const updatedFiles = state.allFiles.map(f => {
      if (state.activeFile && f.name === state.activeFile.name) {
        return { ...f, content: state.fileContent };
      }
      return f;
    });

    return {
      allFiles: updatedFiles,
      activeFile: file,
      fileContent: file ? file.content : ''
    };
  }),

  setFileContent: (content) => set((state) => {
    const updatedAllFiles = state.allFiles.map(f => {
      if (state.activeFile && f.name === state.activeFile.name) {
        return { ...f, content };
      }
      return f;
    });
    const updatedOpenTabs = state.openTabs.map(t => {
      if (state.activeFile && t.name === state.activeFile.name) {
        return { ...t, content };
      }
      return t;
    });
    return {
      fileContent: content,
      allFiles: updatedAllFiles,
      openTabs: updatedOpenTabs
    };
  })
}));