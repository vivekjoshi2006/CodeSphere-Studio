import React, { useEffect, useState, useRef } from 'react';

interface ConsoleLine {
  type: 'stdout' | 'stderr' | 'system';
  text: string;
}

interface TerminalInstance {
  id: number;
  name: string; 
  lines: ConsoleLine[];
}

interface ProblemItem {
  line: number;
  message: string;
  raw: string;
}

export const TerminalComponent: React.FC = () => {
  const [activePanelTab, setActivePanelTab] = useState<'problems' | 'output' | 'debug' | 'terminal' | 'ports'>('terminal');
  const [terminals, setTerminals] = useState<TerminalInstance[]>([{ id: 1, name: 'Console 1', lines: [] }]);
  const [activeTerminalId, setActiveTerminalId] = useState<number>(1);
  const [isSplit, setIsSplit] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNameValue, setEditNameValue] = useState<string>('');
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const bottomRef = useRef<any>(null);

  useEffect(() => {
    const globalObj = globalThis as any;

    const handleStdout = (e: any) => {
      setTerminals((prev) => prev.map(t => 
        t.id === activeTerminalId ? { ...t, lines: [...t.lines, { type: 'stdout', text: e.detail }] } : t
      ));
    };

    const handleStderr = (e: any) => {
      const errText = e.detail;
      setTerminals((prev) => prev.map(t => 
        t.id === activeTerminalId ? { ...t, lines: [...t.lines, { type: 'stderr', text: errText }] } : t
      ));

      try {
        const lineMatch = errText.match(/line (\d+)/i);
        const lineNumber = lineMatch ? parseInt(lineMatch[1]) : 0;
        const errLines = errText.trim().split('\n');
        const errorMessage = errLines[errLines.length - 1] || 'Exception occurred';

        if (lineNumber > 0) {
          setProblems((prev) => {
            const filtered = prev.filter(p => p.line !== lineNumber);
            return [...filtered, { line: lineNumber, message: errorMessage, raw: errText }];
          });
          setActivePanelTab('problems');
        }
      } catch (err) {
        console.error("Trace parser error:", err);
      }
    };

    const handleSystem = (e: any) => {
      setTerminals((prev) => prev.map(t => 
        t.id === activeTerminalId ? { ...t, lines: [...t.lines, { type: 'system', text: e.detail }] } : t
      ));
    };

    const handleClear = () => {
      setTerminals((prev) => prev.map(t => 
        t.id === activeTerminalId ? { ...t, lines: [] } : t
      ));
      setProblems([]);
    };

    globalObj.addEventListener('pyodide-stdout', handleStdout);
    globalObj.addEventListener('pyodide-stderr', handleStderr);
    globalObj.addEventListener('pyodide-system', handleSystem);
    globalObj.addEventListener('pyodide-clear', handleClear);

    return () => {
      globalObj.removeEventListener('pyodide-stdout', handleStdout);
      globalObj.removeEventListener('pyodide-stderr', handleStderr);
      globalObj.removeEventListener('pyodide-system', handleSystem);
      globalObj.removeEventListener('pyodide-clear', handleClear);
    };
  }, [activeTerminalId]);

  useEffect(() => {
    if (bottomRef.current) {
      try {
        bottomRef.current.scrollIntoView({ behavior: 'smooth' });
      } catch (err) {
        bottomRef.current.scrollIntoView();
      }
    }
  }, [terminals, activeTerminalId, activePanelTab]);

  const handleAddNewTerminal = () => {
    const newId = terminals.length > 0 ? Math.max(...terminals.map(t => t.id)) + 1 : 1;
    setTerminals([...terminals, { id: newId, name: `Console ${newId}`, lines: [] }]);
    setActiveTerminalId(newId);
    setActivePanelTab('terminal');
  };

  const handleCloseTerminal = (id: number, e: any) => {
    e.stopPropagation();
    if (terminals.length === 1) return;
    const nextTerminals = terminals.filter(t => t.id !== id);
    setTerminals(nextTerminals);
    if (activeTerminalId === id) {
      setActiveTerminalId(nextTerminals[nextTerminals.length - 1].id);
    }
  };

  const startRename = (id: number, currentName: string, e: any) => {
    e.stopPropagation();
    setEditingId(id);
    setEditNameValue(currentName);
  };

  const saveRename = (id: number) => {
    if (editNameValue.trim()) {
      setTerminals(prev => prev.map(t => t.id === id ? { ...t, name: editNameValue.trim() } : t));
    }
    setEditingId(null);
  };

  return (
    <div className="w-full h-full bg-[#1e1e1e] p-3 flex flex-col font-mono text-[13px] overflow-hidden select-none border-t border-[#2d2d2d]">
      <div className="flex justify-between items-center pb-2 border-b border-[#2d2d2d] mb-2">
        <div className="flex items-center gap-6 text-gray-400 font-semibold tracking-wide">
          <button onClick={() => setActivePanelTab('problems')} className={`uppercase pb-1 relative hover:text-white ${activePanelTab === 'problems' ? 'text-white border-b-2 border-blue-500 font-bold' : ''}`}>
            Problems {problems.length > 0 && <span className="ml-1 bg-red-600 text-white rounded-full px-1.5 py-0.5 text-[10px] font-bold">{problems.length}</span>}
          </button>
          <button onClick={() => setActivePanelTab('output')} className={`uppercase pb-1 hover:text-white ${activePanelTab === 'output' ? 'text-white border-b-2 border-blue-500 font-bold' : ''}`}>Output</button>
          <button onClick={() => setActivePanelTab('debug')} className={`uppercase pb-1 hover:text-white ${activePanelTab === 'debug' ? 'text-white border-b-2 border-blue-500 font-bold' : ''}`}>Debug Console</button>
          <button onClick={() => setActivePanelTab('terminal')} className={`uppercase pb-1 hover:text-white ${activePanelTab === 'terminal' ? 'text-white border-b-2 border-blue-500 font-bold' : ''}`}>Terminal</button>
          <button onClick={() => setActivePanelTab('ports')} className={`uppercase pb-1 hover:text-white ${activePanelTab === 'ports' ? 'text-white border-b-2 border-blue-500 font-bold' : ''}`}>Ports</button>
        </div>

        <div className="flex items-center gap-3">
          {activePanelTab === 'terminal' && (
            <div className="flex items-center gap-1.5 border-r border-[#2d2d2d] pr-3">
              {terminals.map((t) => (
                <div key={t.id} onClick={() => setActiveTerminalId(t.id)} className={`flex items-center gap-1.5 px-2.5 py-0.5 cursor-pointer rounded transition-all text-[13px] ${activeTerminalId === t.id ? 'bg-[#2d2d2d] text-white font-bold' : 'text-gray-500 hover:text-gray-300'}`}>
                  {editingId === t.id ? (
                    <input type="text" value={editNameValue} onChange={(e: any) => setEditNameValue(e.target.value)} onBlur={() => saveRename(t.id)} onKeyDown={(e) => e.key === 'Enter' && saveRename(t.id)} className="bg-[#1e1e1e] border border-blue-500 text-white px-1 outline-none text-[10px] w-16" autoFocus />
                  ) : (
                    <span onDoubleClick={(e) => startRename(t.id, t.name, e)} title="Double click to rename">{t.name}</span>
                  )}
                  {terminals.length > 1 && <button onClick={(e) => handleCloseTerminal(t.id, e)} className="hover:text-red-400 text-[10px]">✕</button>}
                </div>
              ))}
              <button onClick={handleAddNewTerminal} className="text-gray-400 hover:text-white px-1.5 py-0.5 text-lg font-bold">+</button>
            </div>
          )}

          <div className="flex gap-2 text-[13px]">
            <button 
              onClick={() => {
                if (terminals.length === 1 && !isSplit) {
                  (globalThis as any).alert("Please create a new console first by clicking '+' to split!");
                  return;
                }
                setIsSplit(!isSplit);
              }}
              className={`text-[15px] px-2 py-0.5 rounded transition ${isSplit ? 'bg-blue-600 text-white' : 'bg-[#2d2d2d] text-gray-400 hover:text-white'} ${terminals.length === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isSplit ? "Unsplit" : "Split Panel"}
            </button>
            <button onClick={() => { setTerminals(terminals.map(t => t.id === activeTerminalId ? { ...t, lines: [] } : t)); setProblems([]); }} className="text-[15px] text-gray-400 hover:text-white px-2 py-0.5 bg-[#2d2d2d] rounded">Clear</button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {activePanelTab === 'problems' && (
          <div className="flex-1 overflow-y-auto space-y-2 text-xs pr-1">
            {problems.length === 0 ? (
              <span className="text-[15px] text-gray-500 italic">No problems have been detected.</span>
            ) : (
              problems.map((p, idx) => (
                <div key={idx} className="flex flex-col border border-red-900 bg-red-950/20 p-2.5 rounded gap-1">
                  <div className="flex items-center gap-2 text-red-400 font-bold"><span className="select-none">🔴</span>Syntax/Runtime Trace error:</div>
                  <div className="pl-6 text-gray-300"><span className="text-yellow-500 font-semibold font-mono">Line {p.line}:</span> {p.message}</div>
                  <pre className="pl-6 text-[10px] text-gray-500 overflow-x-auto whitespace-pre-wrap select-text leading-tight mt-1 border-t border-[#3a1a1a] pt-1">{p.raw}</pre>
                </div>
              ))
            )}
          </div>
        )}

        {activePanelTab === 'output' && (
          <div className="flex-1 overflow-y-auto space-y-1 select-text text-gray-400 pr-1">
            <div className="text-gray-600 font-semibold mb-1 select-none">[System Output Compile logs]</div>
            {terminals.find((t) => t.id === activeTerminalId)?.lines.filter((l) => l.type === 'system').map((line, idx) => (
              <div key={idx} className="text-green-500 leading-relaxed font-bold">{line.text}</div>
            ))}
            {terminals.find((t) => t.id === activeTerminalId)?.lines.filter((l) => l.type === 'system').length === 0 && <span className="text-gray-600 italic">No build output logs available.</span>}
          </div>
        )}

        {activePanelTab === 'debug' && (
          <div className="flex-1 overflow-y-auto text-gray-500 italic pr-1 select-text">
            <div>&gt; pyodide.runPythonAsync() debugging frame active</div>
            <div className="mt-1 text-gray-600">No active inspector streams.</div>
          </div>
        )}

        {activePanelTab === 'terminal' && (
          <div className={`flex-1 overflow-hidden grid gap-3 ${isSplit ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {terminals.filter((t) => !isSplit ? t.id === activeTerminalId : true).map((t) => (
              <div key={t.id} onClick={() => setActiveTerminalId(t.id)} className={`flex flex-col h-full overflow-y-auto pr-1 select-text p-2 rounded ${isSplit && activeTerminalId === t.id ? 'border border-blue-500' : 'border border-[#2d2d2d]'}`}>
                {isSplit && <div className="text-[12px] text-gray-500 pb-1 font-bold">Active Panel: {t.name} {activeTerminalId === t.id}</div>}
                <div className="flex-1 space-y-1">
                  {t.lines.filter(l => l.type !== 'system').length === 0 ? (
                    <span className="text-[18px] text-gray-600 italic">No output yet. Write code and click Run.</span>
                  ) : (
                    t.lines.filter(l => l.type !== 'system').map((line, idx) => (
                      <div key={idx} className={`whitespace-pre-wrap text-[15px] leading-7 ${line.type === 'stderr' ? 'text-red-400 font-semibold' : 'text-gray-200'}`}>{line.text}</div>
                    ))
                  )}
                  <div ref={activeTerminalId === t.id ? bottomRef : null} />
                </div>
              </div>
            ))}
          </div>
        )}

        {activePanelTab === 'ports' && (
          <div className="flex-1 overflow-y-auto pr-1 select-text">
            <div className="text-gray-500 font-semibold mb-2 select-none">Web Sandbox Dynamic Port Listeners:</div>
            <div className="grid grid-cols-3 border-b border-[#2d2d2d] pb-1 font-bold text-gray-500 select-none"><span>Local Address</span><span>Port</span><span>Status</span></div>
            <div className="space-y-1.5 mt-2 text-gray-400 select-text">
              <div className="grid grid-cols-3"><span className="text-blue-400">localhost (Vite server)</span><span>5173</span><span className="text-green-500 font-bold">● Listening</span></div>
              <div className="grid grid-cols-3"><span className="text-blue-400">wasm-pyodide CDNs</span><span>443 (HTTPS)</span><span className="text-green-500 font-bold">● Connected</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TerminalComponent;