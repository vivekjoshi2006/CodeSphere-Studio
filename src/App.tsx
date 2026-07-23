import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { FileExplorer } from './components/Sidebar/FileExplorer';
import { EditorMeta } from './components/StatusBar/EditorMeta';
import { TerminalComponent } from './components/Panel/Terminal';
import { useEditorStore } from './store/editorStore';

const TabBar: React.FC = () => {
  const { openTabs, activeFile, setActiveFile, closeFile, renameFile } = useEditorStore();
  const [editingFileName, setEditingFileName] = useState<string | null>(null);
  const [tempName, setTempName] = useState<string>('');

  if (openTabs.length === 0) return null;

  const handleDoubleClick = (fileName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFileName(fileName);
    setTempName(fileName);
  };

  const handleSaveRename = (oldName: string) => {
    if (tempName.trim() && tempName !== oldName) {
      renameFile(oldName, tempName.trim());
    }
    setEditingFileName(null);
  };

  return (
    <div className="flex bg-[#0f1015] border-b border-[#1e1f29] overflow-x-auto select-none h-9 items-end">
      {openTabs.map((file) => {
        const isActive = activeFile?.name === file.name;
        const isEditing = editingFileName === file.name;

        return (
          <div
            key={file.name}
            onClick={() => setActiveFile(file)}
            onDoubleClick={(e) => handleDoubleClick(file.name, e)}
            className={`flex items-center gap-2 px-4 h-[30px] rounded-t-md cursor-pointer border-r border-[#15161c] text-[13px] font-semibold transition-all duration-200 relative select-none ${isActive
              ? 'bg-[#15161c] text-white font-bold border-t-2 border-blue-500 shadow-[0_-2px_10px_rgba(59,130,246,0.1)]'
              : 'bg-[#0f1015] text-gray-500 hover:text-gray-300 hover:bg-[#13141c]'
              }`}
          >
            {isEditing ? (
              <input
                type="text"
                value={tempName}
                onChange={(e: any) => setTempName(e.target.value)}
                onBlur={() => handleSaveRename(file.name)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(file.name)}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#0f1015] text-white border border-blue-500 rounded px-1 text-xs outline-none w-24"
                autoFocus
              />
            ) : (
              <span>📄 {file.name.split('/').pop() || file.name}</span>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                closeFile(file.name);
              }}
              className="hover:bg-[#252630] rounded-sm p-0.5 text-xs text-gray-500 hover:text-white transition-colors duration-150"
            >
              ✕
            </button>

            {isActive && (
              <span className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]" />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default function App() {
  const { activeFile, fileContent, setFileContent, openTabs } = useEditorStore();

  // Language selector state
  const [selectedLanguage, setSelectedLanguage] = useState<'python' | 'java' | 'cpp' | 'c'>('python');

  // Loading WASM engines state variables
  const [pyodide, setPyodide] = useState<any>(null);
  const [isPyodideLoading, setIsPyodideLoading] = useState<boolean>(true);
  const [isJavaLoading, setIsJavaLoading] = useState<boolean>(true);

  // Layout sizing and visibility states
  const [sidebarWidth, setSidebarWidth] = useState<number>(240);
  const [terminalHeight, setTerminalHeight] = useState<number>(220);
  const [splitEditorWidth, setSplitEditorWidth] = useState<number>(50);

  const [showTerminal, setShowTerminal] = useState<boolean>(false);
  const [showSidebar, setShowSidebar] = useState<boolean>(true);
  const [isSplitEditor, setIsSplitEditor] = useState<boolean>(false);

  // Auto extension change handler on language selection
  const handleLanguageChange = (newLang: 'python' | 'java' | 'cpp' | 'c') => {
    setSelectedLanguage(newLang);

    if (activeFile) {
      const extMap: Record<string, string> = {
        python: '.py',
        java: '.java',
        cpp: '.cpp',
        c: '.c'
      };

      const targetExt = extMap[newLang];
      const currentName = activeFile.name;
      const lastDotIndex = currentName.lastIndexOf('.');

      const baseName = lastDotIndex !== -1 ? currentName.substring(0, lastDotIndex) : currentName;
      const newFileName = `${baseName}${targetExt}`;

      if (currentName !== newFileName) {
        useEditorStore.getState().renameFile(currentName, newFileName);
      }
    }
  };

  // 1. Initialize Python WASM Engine
  useEffect(() => {
    const initPyodide = async () => {
      try {
        const globalWindow = globalThis as any;
        if (globalWindow.loadPyodide) {
          const instance = await globalWindow.loadPyodide({
            indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.1/full/",
            stdout: (text: string) => {
              (globalThis as any).dispatchEvent(new CustomEvent('pyodide-stdout', { detail: text }));
            },
            stderr: (text: string) => {
              (globalThis as any).dispatchEvent(new CustomEvent('pyodide-stderr', { detail: text }));
            }
          });
          setPyodide(instance);
          setIsPyodideLoading(false);
        }
      } catch (err) {
        console.error("Failed to load Pyodide engine:", err);
      }
    };
    initPyodide();
  }, []);

  // 2. Dynamic Language Runner Router
  const handleRunCode = async () => {
    const globalObj = globalThis as any;

    if (!activeFile) return;

    // Terminal open karke 100ms wait karenge taaki Terminal DOM me mount ho jaye
    setShowTerminal(true);
    await new Promise((r) => setTimeout(r, 100));

    // Clear previous output
    globalObj.dispatchEvent(new CustomEvent('pyodide-clear'));

    // A. Run Python (Pyodide WASM Engine)
    if (selectedLanguage === 'python') {
      if (!pyodide || isPyodideLoading) {
        (globalThis as any).alert("Python Engine is loading, please wait...");
        return;
      }

      try {
        await pyodide.runPythonAsync(fileContent);
      } catch (err: any) {
        (globalThis as any).dispatchEvent(
          new CustomEvent('pyodide-stderr', { detail: `Traceback:\n${err.message}` })
        );
      }
      return;
    }

    // B. Run Java Execution (Godbolt Engine)
    if (selectedLanguage === 'java') {
      try {
        const rawCode = fileContent || activeFile.content || "";

        // Auto-replace 'public class' with 'class' to prevent Godbolt filename error
        const cleanedCode = rawCode.replace(/public\s+class\s+/, 'class ');

        const response = await fetch("https://godbolt.org/api/compiler/java2100/compile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify({
            source: cleanedCode,
            options: {
              userArguments: "",
              compilerOptions: { executorRequest: true },
              filters: { execute: true }
            }
          })
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: any = await response.json();

        let stdoutText = "";
        if (Array.isArray(data.stdout)) {
          stdoutText = data.stdout.map((item: any) => item.text).join('\n');
        }

        let stderrText = "";
        if (Array.isArray(data.stderr)) {
          stderrText = data.stderr.map((item: any) => item.text).join('\n');
        }

        if (stdoutText.trim()) {
          globalObj.dispatchEvent(
            new CustomEvent("pyodide-stdout", { detail: stdoutText + "\n" })
          );
        }

        if (stderrText.trim()) {
          globalObj.dispatchEvent(
            new CustomEvent("pyodide-stderr", { detail: stderrText + "\n" })
          );
        }
      } catch (err: any) {
        (globalThis as any).dispatchEvent(
          new CustomEvent('pyodide-stderr', {
            detail: `\nExecution Error: ${err.message || 'Failed to run Java code'}\n`
          })
        );
      }
      return;
    }

    // C. Run C++ (Wandbox GCC Engine)
    if (selectedLanguage === 'cpp') {
      try {
        const response = await fetch("https://wandbox.org/api/compile.json", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            compiler: "gcc-head",
            code: fileContent
          })
        });

        const data: any = await response.json();

        if (data.program_output) {
          globalObj.dispatchEvent(
            new CustomEvent("pyodide-stdout", { detail: data.program_output })
          );
        }

        if (data.compiler_error || data.program_error) {
          globalObj.dispatchEvent(
            new CustomEvent("pyodide-stderr", { detail: data.compiler_error || data.program_error })
          );
        }
      } catch (err: any) {
        (globalThis as any).dispatchEvent(
          new CustomEvent('pyodide-stderr', { detail: `\nNetwork Error: ${err.message}` })
        );
      }
      return;
    }

    // D. Run C Execution (Godbolt GCC Engine)
    if (selectedLanguage === 'c') {
      try {
        const codeToSend = fileContent || activeFile.content || "";

        const response = await fetch("https://godbolt.org/api/compiler/g132/compile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify({
            source: codeToSend,
            options: {
              userArguments: "-O2",
              compilerOptions: { executorRequest: true },
              filters: { execute: true }
            }
          })
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: any = await response.json();

        let stdoutText = "";
        if (Array.isArray(data.stdout)) {
          stdoutText = data.stdout.map((item: any) => item.text).join('\n');
        }

        let stderrText = "";
        if (Array.isArray(data.stderr)) {
          stderrText = data.stderr.map((item: any) => item.text).join('\n');
        }

        if (stdoutText.trim()) {
          globalObj.dispatchEvent(
            new CustomEvent("pyodide-stdout", { detail: stdoutText + "\n" })
          );
        }

        if (stderrText.trim()) {
          globalObj.dispatchEvent(
            new CustomEvent("pyodide-stderr", { detail: stderrText + "\n" })
          );
        }
      } catch (err: any) {
        globalObj.dispatchEvent(
          new CustomEvent('pyodide-stderr', {
            detail: `\nExecution Error: ${err.message || 'Failed to run C code'}\n`
          })
        );
      }
      return;
    }
  };

  const handleDownloadCode = () => {
    if (activeFile) {
      const doc = (globalThis as any).document;
      const globalURL = (globalThis as any).URL;

      if (!doc || !globalURL) {
        console.error("DOM environments are not available on global scope.");
        return;
      }

      const element = doc.createElement("a");
      const file = new Blob([fileContent], { type: 'text/plain' });
      element.href = globalURL.createObjectURL(file);
      element.download = activeFile.name;
      doc.body.appendChild(element);
      element.click();
      doc.body.removeChild(element);
    }
  };

  const handleSidebarMouseDown = (e: any) => {
    e.preventDefault();
    const doc = (globalThis as any).document;

    const handleMouseMove = (moveEvent: any) => {
      const newWidth = moveEvent.clientX;
      if (newWidth > 150 && newWidth < 500) {
        setSidebarWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      doc.removeEventListener('mousemove', handleMouseMove);
      doc.removeEventListener('mouseup', handleMouseUp);
    };

    doc.addEventListener('mousemove', handleMouseMove);
    doc.addEventListener('mouseup', handleMouseUp);
  };

  const handleTerminalMouseDown = (e: any) => {
    e.preventDefault();
    const doc = (globalThis as any).document;

    const handleMouseMove = (moveEvent: any) => {
      const newHeight = (globalThis as any).innerHeight - moveEvent.clientY;
      if (newHeight > 100 && newHeight < 600) {
        setTerminalHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      doc.removeEventListener('mousemove', handleMouseMove);
      doc.removeEventListener('mouseup', handleMouseUp);
    };

    doc.addEventListener('mousemove', handleMouseMove);
    doc.addEventListener('mouseup', handleMouseUp);
  };

  const handleSplitEditorMouseDown = (e: any) => {
    e.preventDefault();
    const doc = (globalThis as any).document;
    const container = doc.getElementById('editor-container');
    if (!container) return;
    const containerRect = container.getBoundingClientRect();

    const handleMouseMove = (moveEvent: any) => {
      const relativeX = moveEvent.clientX - containerRect.left;
      const percentage = (relativeX / containerRect.width) * 100;
      if (percentage > 20 && percentage < 80) {
        setSplitEditorWidth(percentage);
      }
    };

    const handleMouseUp = () => {
      doc.removeEventListener('mousemove', handleMouseMove);
      doc.removeEventListener('mouseup', handleMouseUp);
    };

    doc.addEventListener('mousemove', handleMouseMove);
    doc.addEventListener('mouseup', handleMouseUp);
  };

  const pane2File = openTabs.find(f => f.name !== activeFile?.name) || activeFile;

  const handlePane2Change = (val: string) => {
    if (pane2File) {
      const updatedTabs = openTabs.map(f => {
        if (f.name === pane2File.name) {
          return { ...f, content: val };
        }
        return f;
      });
      useEditorStore.setState({ openTabs: updatedTabs });
      if (activeFile?.name === pane2File.name) {
        setFileContent(val);
      }
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#15161c] text-white font-sans select-none">
      <header className="h-11 bg-[#0f1015] border-b border-[#1e1f29] flex items-center justify-between px-4 select-none">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 pr-1">
            <span className={`w-2 h-2 rounded-full pulse-glow ${selectedLanguage === 'python' && isPyodideLoading ? 'bg-yellow-500' : 'bg-emerald-500'
              }`} />
            <span className="text-[12px] font-bold text-gray-400 uppercase">
              {selectedLanguage === 'python'
                ? (isPyodideLoading ? "Loading Python" : "Python Ready")
                : selectedLanguage === 'java'
                  ? "Java Ready"
                  : selectedLanguage === 'cpp'
                    ? "C++ Ready"
                    : "C Ready"}
            </span>

            {/* Language Dropdown Selector */}
            <select
              value={selectedLanguage}
              onChange={(e: any) => handleLanguageChange(e.target.value as 'python' | 'java' | 'cpp' | 'c')}
              className="bg-[#15161c] hover:bg-[#1b1c26] text-white border border-[#262736] rounded px-2 py-0.5 text-[12px] outline-none font-sans font-bold cursor-pointer transition"
            >
              <option value="python">Python 🐍 (.py)</option>
              <option value="java">Java ☕ (.java)</option>
              <option value="cpp">C++ ⚙️ (.cpp)</option>
              <option value="c">C ⚙️ (.c)</option>
            </select>
          </div>

          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="bg-gradient-to-r from-indigo-700 to-blue-700 hover:from-indigo-600 hover:to-blue-600 text-white text-[13px] px-3 py-1 rounded border border-blue-500/30 transition-all duration-150 font-bold active:scale-95 shadow-[0_0_10px_rgba(59,130,246,0.12)] hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
          >
            {showSidebar ? "Hide Sidebar" : "Show Sidebar"}
          </button>

          <button
            onClick={() => setShowTerminal(!showTerminal)}
            className="bg-gradient-to-r from-rose-700 to-red-700 hover:from-rose-600 hover:to-red-600 text-white text-[13px] px-3 py-1 rounded border border-red-500/30 transition-all duration-150 font-bold active:scale-95 shadow-[0_0_10px_rgba(244,63,94,0.12)] hover:shadow-[0_0_15px_rgba(244,63,94,0.3)]"
          >
            {showTerminal ? "Close Terminal" : "Open Terminal"}
          </button>

          <button
            onClick={() => setIsSplitEditor(!isSplitEditor)}
            className={`text-[13px] px-3 py-1 rounded border transition-all duration-150 font-bold active:scale-95 ${isSplitEditor
              ? "bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white border-cyan-400/30 shadow-[0_0_10px_rgba(6,182,212,0.15)] hover:shadow-[0_0_18px_rgba(6,182,212,0.45)]"
              : "bg-gradient-to-r from-cyan-700 to-teal-700 hover:from-cyan-600 hover:to-teal-600 text-white border-cyan-500/30 shadow-[0_0_10px_rgba(6,182,212,0.12)] hover:shadow-[0_0_18px_rgba(6,182,212,0.35)]"
              }`}
          >
            Split Editor
          </button>
        </div>

        {activeFile && (
          <div className="flex gap-2">
            <button
              onClick={handleDownloadCode}
              className="flex items-center gap-1.5 bg-gradient-to-r from-violet-700 to-purple-700 hover:from-violet-600 hover:to-purple-600 text-white text-[13px] px-3.5 py-1.5 rounded border border-purple-500/30 transition-all duration-150 font-bold active:scale-95 shadow-[0_0_10px_rgba(139,92,246,0.12)] hover:shadow-[0_0_15px_rgba(139,92,246,0.35)]"
            >
              Download Code
            </button>
            <button
              onClick={handleRunCode}
              disabled={selectedLanguage === 'python' && isPyodideLoading}
              className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500 text-white text-[13px] px-4 py-1.5 rounded transition-all duration-200 font-bold active:scale-95 shadow-[0_0_10px_rgba(16,185,129,0.15)] hover:shadow-[0_0_20px_rgba(16,185,129,0.35)]"
            >
              Run Script
            </button>
          </div>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden h-full">
        {showSidebar && (
          <aside style={{ width: sidebarWidth }} className="h-full bg-[#0f1015] border-r border-[#1e1f29] flex flex-col overflow-hidden shrink-0">
            <div className="flex-1 overflow-y-auto">
              <FileExplorer />
            </div>
          </aside>
        )}

        {showSidebar && (
          <div
            onMouseDown={handleSidebarMouseDown}
            className="w-[3px] hover:w-[4px] h-full bg-[#15161c] hover:bg-blue-500 cursor-col-resize transition-all duration-150 active:bg-blue-600 select-none shrink-0"
          />
        )}

        <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#15161c]">
          <TabBar />

          <div id="editor-container" className="flex-1 relative overflow-hidden bg-[#15161c] flex h-full">
            <div style={{ width: isSplitEditor ? `${splitEditorWidth}%` : '100%' }} className="h-full relative overflow-hidden shrink-0 bg-[#15161c]">
              {activeFile ? (
                <Editor
                  height="100%"
                  language={selectedLanguage}
                  theme="vs-dark"
                  value={fileContent}
                  onChange={(val) => setFileContent(val || '')}
                  options={{ fontSize: 13, minimap: { enabled: true }, tabSize: 4, insertSpaces: true, lineNumbersMinChars: 3, mouseWheelZoom: true }}
                />
              ) : (
                <div className="text-[20px] h-full flex items-center justify-center text-gray-500 text-xs italic">Create a file to begin writing.</div>
              )}
            </div>

            {isSplitEditor && (
              <div
                onMouseDown={handleSplitEditorMouseDown}
                className="w-[3px] hover:w-[4px] h-full bg-[#111217] hover:bg-blue-500 cursor-col-resize transition-all duration-150 active:bg-blue-600 select-none shrink-0"
              />
            )}

            {isSplitEditor && (
              <div style={{ width: `${100 - splitEditorWidth}%` }} className="h-full relative overflow-hidden border-l border-[#1e1f29] flex flex-col shrink-0 bg-[#15161c]">
                <div className="bg-[#0f1015] border-b border-[#1e1f29] px-3 py-1.5 flex justify-between items-center text-[12px] text-gray-500 font-bold select-none font-mono">
                  <span>📄 {pane2File ? pane2File.name : "Split Pane"}</span>
                  <span className="text-[12px] text-blue-500 font-mono text-[9px] uppercase tracking-wider">Pane 2</span>
                </div>
                <div className="flex-1 relative">
                  <Editor
                    height="100%"
                    language={selectedLanguage}
                    theme="vs-dark"
                    value={pane2File ? pane2File.content : ""}
                    onChange={(val) => handlePane2Change(val || '')}
                    options={{ fontSize: 13, minimap: { enabled: false }, tabSize: 4, insertSpaces: true, lineNumbersMinChars: 3, mouseWheelZoom: true }}
                  />
                </div>
              </div>
            )}
          </div>

          {showTerminal && (
            <div onMouseDown={handleTerminalMouseDown} className="h-[3px] hover:h-[4px] w-full bg-[#15161c] hover:bg-blue-500 cursor-row-resize transition-all duration-150 active:bg-blue-600 select-none shrink-0" />
          )}

          {showTerminal && (
            <div style={{ height: terminalHeight }} className="border-t border-[#1e1f29] overflow-hidden shrink-0 bg-[#0f1015]">
              <TerminalComponent />
            </div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="h-6 bg-[#0f1015] border-t border-[#1e1f29] text-gray-400 flex items-center justify-between px-3 text-xs shrink-0 select-none">
        <div className="text-[13px] text-gray-500 font-mono uppercase tracking-wider font-semibold">
          Web Sandbox ({
            selectedLanguage === 'python' ? 'Pyodide v0.26.1 - Python' :
              selectedLanguage === 'java' ? 'OpenJDK Engine - Java' :
                selectedLanguage === 'cpp' ? 'GCC Engine - C++' :
                  'GCC Engine - C'
          })
        </div>
        <EditorMeta selectedLanguage={selectedLanguage} />
      </footer>
    </div>
  );
}