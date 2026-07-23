import React, { useState, useEffect, useRef } from 'react';
import { useEditorStore } from '../../store/editorStore';

interface OutlineItem {
  type: 'class' | 'function';
  name: string;
}

export const FileExplorer: React.FC = () => {
  const { allFiles, activeFile, fileContent, createVirtualFile, deleteVirtualFile, setActiveFile, renameFile } = useEditorStore();

  // File Creation States
  const [newFileName, setNewFileName] = useState('');
  const [showInput, setShowInput] = useState(false);

  // Folder Creation States
  const [folders, setFolders] = useState<string[]>([]);
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderInput, setShowFolderInput] = useState(false);

  // Selected folder for automatic nesting
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);

  // Accordion Sections heights
  const [filesHeight, setFilesHeight] = useState<number>(300);
  const [outlineHeight, setOutlineHeight] = useState<number>(150);
  const [timelineHeight, setTerminalHeight] = useState<number>(150);

  const [sections, setSections] = useState({
    files: true,
    outline: false,
    timeline: false
  });

  const [history, setHistory] = useState<{ time: string; content: string }[]>([]);

  // Inline Rename States & Ref
  const [editingFileName, setEditingFileName] = useState<string | null>(null);
  const [tempName, setTempName] = useState<string>('');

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

  // TIMELINE HISTORY
  useEffect(() => {
    if (!fileContent.trim()) return;

    const lastSnapshot = history[0]?.content;
    if (fileContent === lastSnapshot) return;

    const timer = setTimeout(() => {
      const timeLabel = new Date().toLocaleTimeString();
      setHistory((prev) => [
        { time: timeLabel, content: fileContent },
        ...prev
      ]);
    }, 2000);

    return () => clearTimeout(timer);
  }, [fileContent]);

  const getOutlineItems = (): OutlineItem[] => {
    if (!fileContent) return [];
    const lines = fileContent.split('\n');
    const items: OutlineItem[] = [];
    lines.forEach(line => {
      const classMatch = line.match(/^\s*class\s+(\w+)/);
      if (classMatch) {
        items.push({ type: 'class', name: classMatch[1] });
      }
      const funcMatch = line.match(/^\s*def\s+(\w+)/);
      if (funcMatch) {
        items.push({ type: 'function', name: funcMatch[1] });
      }
    });
    return items;
  };

  const handleCreateFile = (e: any) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    let name = newFileName.trim();
    if (!name.includes('.')) {
      name += '.py';
    }

    const finalPath = selectedFolder ? `${selectedFolder}/${name}` : name;

    createVirtualFile(finalPath, `# Code for ${finalPath}\nprint("Running ${finalPath}!")\n`);
    setNewFileName('');
    setShowInput(false);
  };

  const handleCreateFolder = (e: any) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const finalFolder = selectedFolder ? `${selectedFolder}/${newFolderName.trim()}` : newFolderName.trim();

    setFolders([...folders, finalFolder]);
    setNewFolderName('');
    setShowFolderInput(false);
  };

  const handleDeleteFolder = (folderName: string, e?: any) => {
    if (e) e.stopPropagation();

    const nestedFiles = allFiles.filter(f => f.name.startsWith(`${folderName}/`));
    nestedFiles.forEach(file => {
      deleteVirtualFile(file.name);
    });

    setFolders(folders.filter(f => f !== folderName));

    if (selectedFolder === folderName) {
      setSelectedFolder(null);
    }
  };

  const handleFolderKeyDown = (e: any, folderName: string) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      handleDeleteFolder(folderName);
    }
  };

  const handleFileKeyDown = (e: any, fileName: string) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      deleteVirtualFile(fileName);
    }
  };

  const handleEmptyAreaClick = () => {
    setSelectedFolder(null);
    setShowInput(false);
    setShowFolderInput(false);
  };

  const handleDragOver = (e: any) => e.preventDefault();

  const handleDrop = async (e: any) => {
    e.preventDefault();
    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      for (let i = 0; i < droppedFiles.length; i++) {
        const file = droppedFiles[i];
        try {
          const text = await file.text();
          const fileName = file.name;
          const finalPath = selectedFolder ? `${selectedFolder}/${fileName}` : fileName;
          createVirtualFile(finalPath, text);
        } catch (err) {
          console.warn("Could not read dropped file:", err);
        }
      }
    }
  };

  const handleResizeFiles = (e: any) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = filesHeight;
    const doc = (globalThis as any).document;

    const handleMouseMove = (moveEvent: any) => {
      const newHeight = startHeight + (moveEvent.clientY - startY);
      if (newHeight > 80 && newHeight < 500) {
        setFilesHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      doc.removeEventListener('mousemove', handleMouseMove);
      doc.removeEventListener('mouseup', handleMouseUp);
    };

    doc.addEventListener('mousemove', handleMouseMove);
    doc.addEventListener('mouseup', handleMouseUp);
  };

  const handleResizeOutline = (e: any) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = outlineHeight;
    const doc = (globalThis as any).document;

    const handleMouseMove = (moveEvent: any) => {
      const newHeight = startHeight + (moveEvent.clientY - startY);
      if (newHeight > 50 && newHeight < 300) {
        setOutlineHeight(newHeight);
      }
    };

    const handleMouseUp = () => {
      doc.removeEventListener('mousemove', handleMouseMove);
      doc.removeEventListener('mouseup', handleMouseUp);
    };

    doc.addEventListener('mousemove', handleMouseMove);
    doc.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      id="sidebar-container"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="h-full flex flex-col font-sans select-none text-xs text-gray-300 overflow-hidden"
    >
      {/* SECTION 1: WORKSPACE FILES PANEL */}
      <div
        style={sections.files && (sections.outline || sections.timeline) ? { height: filesHeight } : {}}
        className={`flex flex-col border-b border-[#1e1f29] p-3 overflow-hidden shrink-0 ${sections.files && !sections.outline && !sections.timeline ? 'flex-1' : ''
          }`}
      >
        <div className="flex justify-between items-center mb-2 shrink-0">
          <span
            onClick={() => setSections({ ...sections, files: !sections.files })}
            className="font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white"
          >
            {sections.files ? "▼" : "▶"} Workspace
          </span>
          <div className="flex gap-1.5">
            <button onClick={(e) => { e.stopPropagation(); setShowFolderInput(!showFolderInput); }} className="bg-[#15161c] hover:bg-[#1b1c26] text-white text-[13px] px-2 py-0.5 rounded border border-[#262736] transition">
              + Folder
            </button>
            <button onClick={(e) => { e.stopPropagation(); setShowInput(!showInput); }} className="bg-[#0e639c] hover:bg-[#1177bb] text-white text-[13px] px-2 py-0.5 rounded transition">
              + File
            </button>
          </div>
        </div>

        {sections.files && (
          <div
            onClick={handleEmptyAreaClick}
            className="flex-1 overflow-y-auto space-y-2 mt-1 pr-1 h-full min-h-[100px]"
          >
            {selectedFolder && (
              <div className="bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2 py-1 rounded flex justify-between items-center text-[10px]">
                <span>📁 Nesting: <b className="font-mono">{selectedFolder}</b></span>
                <button onClick={(e) => { e.stopPropagation(); setSelectedFolder(null); }} className="hover:text-white">✕</button>
              </div>
            )}

            {showFolderInput && (
              <form onSubmit={handleCreateFolder} onClick={(e) => e.stopPropagation()} className="mb-2 select-text p-1.5 border border-[#1e1f29] rounded bg-[#0f1015]">
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e: any) => setNewFolderName(e.target.value)}
                  placeholder={selectedFolder ? `Folder inside ${selectedFolder}` : "Folder name"}
                  className="w-full bg-[#15161c] border border-[#262736] text-white text-[11px] px-2 py-1 rounded outline-none"
                  autoFocus
                />
              </form>
            )}

            {showInput && (
              <form onSubmit={handleCreateFile} onClick={(e) => e.stopPropagation()} className="mb-2 select-text p-1.5 border border-[#1e1f29] rounded bg-[#0f1015]">
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e: any) => setNewFileName(e.target.value)}
                  placeholder={selectedFolder ? `File inside ${selectedFolder}` : "File name"}
                  className="w-full bg-[#15161c] border border-[#262736] text-white text-[11px] px-2 py-1 rounded outline-none"
                  autoFocus
                />
              </form>
            )}

            {/* Render Folders and nested files */}
            <div className="space-y-2 mt-1">
              {folders.map(folder => {
                const nestedFiles = allFiles.filter(f => f.name.startsWith(`${folder}/`));
                const isFolderSelected = selectedFolder === folder;

                return (
                  <div key={folder} className="pl-1 space-y-1">
                    <div
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); setSelectedFolder(isFolderSelected ? null : folder); }}
                      onKeyDown={(e: any) => handleFolderKeyDown(e, folder)}
                      className={`group flex items-center justify-between gap-1.5 py-1 px-1.5 rounded cursor-pointer transition border border-transparent outline-none focus:bg-[#2a2d2e] focus:border-blue-500/20 ${isFolderSelected ? 'bg-blue-600/10 border-blue-500/30 text-white font-bold' : 'hover:bg-[#202223] hover:text-gray-200'
                        }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <span>📁</span>
                        <span className="truncate">{folder}</span>
                      </div>
                      <button onClick={(e) => handleDeleteFolder(folder, e)} className="opacity-0 group-hover:opacity-100 hover:text-red-400 text-[10px] px-1 transition">🗑️</button>
                    </div>

                    <div className="border-l border-[#3a3a3b] ml-2 pl-2 space-y-1">
                      {nestedFiles.map(file => {
                        const isActive = activeFile?.name === file.name;
                        const isEditing = editingFileName === file.name;
                        const displayName = file.name.split('/').pop() || file.name;
                        return (
                          <div
                            key={file.name}
                            tabIndex={0}
                            onClick={(e) => { e.stopPropagation(); useEditorStore.getState().openFile(file); }}
                            onDoubleClick={(e) => handleDoubleClick(file.name, e)}
                            onKeyDown={(e: any) => handleFileKeyDown(e, file.name)}
                            className={`group flex items-center justify-between py-1 px-1.5 rounded cursor-pointer transition outline-none border border-transparent focus:bg-[#2a2d2e] focus:border-blue-500/20 ${isActive ? 'bg-[#2a2d2e] text-white font-semibold' : 'text-gray-500 hover:bg-[#202223]'
                              }`}
                          >
                            {isEditing ? (
                              <input
                                type="text"
                                value={tempName}
                                autoFocus
                                onFocus={(e: any) => e.target.select()}
                                onChange={(e: any) => setTempName(e.target.value)}
                                onBlur={() => handleSaveRename(file.name)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(file.name)}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-[#0f1015] text-white border border-blue-500 rounded px-1 text-xs outline-none w-full"
                              />
                            ) : (
                              <span className="truncate text-[13.5px]">📄 {displayName}</span>
                            )}
                            <button onClick={(e: any) => { e.stopPropagation(); deleteVirtualFile(file.name); }} className="opacity-0 group-hover:opacity-100 hover:text-red-400 text-[10px]">🗑️</button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Root Files */}
            <div className="space-y-1 mt-1">
              {allFiles
                .filter(file => !file.name.includes('/'))
                .map((file) => {
                  const isActive = activeFile?.name === file.name;
                  const isEditing = editingFileName === file.name;
                  return (
                    <div
                      key={file.name}
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); useEditorStore.getState().openFile(file); }}
                      onDoubleClick={(e) => handleDoubleClick(file.name, e)}
                      onKeyDown={(e: any) => handleFileKeyDown(e, file.name)}
                      className={`group flex items-center justify-between py-1 px-1.5 rounded cursor-pointer transition outline-none border border-transparent focus:bg-[#2a2d2e] focus:border-blue-500/20 ${isActive ? 'bg-[#2a2d2e] text-white font-semibold' : 'text-gray-400 hover:bg-[#202223]'
                        }`}
                    >
                      {isEditing ? (
                        <input
                          type="text"
                          value={tempName}
                          autoFocus
                          onFocus={(e: any) => e.target.select()}
                          onChange={(e: any) => setTempName(e.target.value)}
                          onBlur={() => handleSaveRename(file.name)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(file.name)}
                          onClick={(e) => e.stopPropagation()}
                          className="bg-[#0f1015] text-white border border-blue-500 rounded px-1 text-xs outline-none w-full"
                        />
                      ) : (
                        <span className="truncate text-[13.5px]">📄 {file.name}</span>
                      )}
                      <button onClick={(e: any) => { e.stopPropagation(); deleteVirtualFile(file.name); }} className="opacity-0 group-hover:opacity-100 hover:text-red-400 text-[10px]">🗑️</button>
                    </div>
                  );
                })}
            </div>

          </div>
        )}
      </div>

      {sections.files && sections.outline && (
        <div
          onMouseDown={handleResizeFiles}
          className="h-[3px] w-full bg-[#1e1f29] hover:bg-blue-500 cursor-row-resize transition-all duration-150 active:bg-blue-600 select-none shrink-0 border-y border-[#0f1015]"
        />
      )}

      {/* SECTION 2: PYTHON OUTLINE PANEL */}
      <div
        style={sections.outline && sections.timeline ? { height: outlineHeight } : {}}
        className={`flex flex-col border-b border-[#1e1f29] p-3 overflow-hidden shrink-0 ${sections.outline && !sections.timeline ? 'flex-grow flex-1' : ''
          }`}
      >
        <span
          onClick={() => setSections({ ...sections, outline: !sections.outline })}
          className="font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white shrink-0 mb-2"
        >
          {sections.outline ? "▼" : "▶"} Outline
        </span>
        {sections.outline && (
          <div className="flex-1 overflow-y-auto space-y-1.5 font-mono text-[13px] pl-1 text-gray-300">
            <div className="text-gray-400 flex items-center gap-1.5 py-0.5 select-none font-bold">
              <span>📄</span>
              <span className="truncate">{activeFile ? activeFile.name : "No open script"}</span>
            </div>

            <div className="border-l border-[#262736] ml-2 pl-3 space-y-1">
              {getOutlineItems().length === 0 ? (
                <span className="text-[13px] text-gray-600 italic">No classes or functions detected.</span>
              ) : (
                getOutlineItems().map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 hover:text-white cursor-pointer select-text">
                    <span className={item.type === 'class' ? 'text-purple-400' : 'text-cyan-400'}>
                      {item.type === 'class' ? '[C]' : '[λ]'}
                    </span>
                    <span className="truncate font-semibold">{item.name}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {(sections.outline || sections.files) && sections.timeline && (
        <div
          onMouseDown={sections.outline ? handleResizeOutline : handleResizeFiles}
          className="h-[3px] w-full bg-[#1e1f29] hover:bg-blue-500 cursor-row-resize transition-all duration-150 active:bg-blue-600 select-none shrink-0 border-y border-[#0f1015]"
        />
      )}

      {/* SECTION 3: TIMELINE */}
      <div
        style={sections.timeline && !sections.files && !sections.outline ? {} : { height: timelineHeight }}
        className={`flex flex-col p-3 overflow-hidden shrink-0 ${sections.timeline ? 'flex-grow flex-1' : ''
          }`}
      >
        <span
          onClick={() => setSections({ ...sections, timeline: !sections.timeline })}
          className="font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white shrink-0 mb-2 flex justify-between items-center w-full"
        >
          <span>{sections.timeline ? "▼" : "▶"} Timeline</span>
        </span>

        {sections.timeline && (
          <div className="flex-1 overflow-y-auto space-y-1 font-mono text-[10px] pr-1">
            <div className="text-[12px] text-yellow-500/80 mb-2">History auto-saves as you type</div>
            {history.length === 0 ? (
              <span className="text-gray-600 italic text-center block pt-2">No history taken yet.</span>
            ) : (
              history.map((h, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    useEditorStore.getState().setFileContent(h.content);
                  }}
                  className="hover:bg-[#202223] py-1 px-1.5 rounded cursor-pointer flex justify-between items-center text-[13px] group transition-all"
                >
                  <div className="flex items-center gap-2 text-gray-300">
                    <span className="text-white text-[12px] select-none">○</span>
                    <span>File Saved</span>
                  </div>
                  <span className="text-white text-[13px] group-hover:text-gray-400 transition-colors">{h.time}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileExplorer;