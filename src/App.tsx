import React, { useState, useEffect, useRef, useCallback } from 'react';
import JSZip from 'jszip';
import { Header } from './components/Header';
import { FileTabs } from './components/FileTabs';
import { MonacoEditorWrapper } from './components/MonacoEditorWrapper';
import { XtermTerminal } from './components/XtermTerminal';
import { VfsSidebar } from './components/VfsSidebar';
import { Footer } from './components/Footer';
import { CodeSnippetsModal } from './components/CodeSnippetsModal';
import { SettingsModal, CompilerSettings } from './components/SettingsModal';
import { CppWorkerManager } from './worker/workerManager';
import { VFile, CompilerDiagnostic, ExecutionState, CppTemplate } from './types';
import {
  createDefaultFiles,
  sanitizeFileName,
  loadWorkspaceFromLocalStorage,
  saveWorkspaceToLocalStorage,
  clearWorkspaceLocalStorage
} from './vfs/fileSystem';
import { formatCppCode } from './utils/cppFormatter';
import { ThemeId, CustomThemeColors, getEffectiveTheme } from './theme/themeConfig';
import { Sidebar, GripVertical, GripHorizontal, Code2, Terminal as TerminalIcon, Columns2 } from 'lucide-react';

export default function App() {
  // Load workspace from local storage if present
  const initialWorkspace = loadWorkspaceFromLocalStorage();

  const [files, setFiles] = useState<VFile[]>(() => initialWorkspace?.files || createDefaultFiles());
  const [activeFileId, setActiveFileId] = useState<string>(() => initialWorkspace?.activeFileId || 'file-main');
  const [executionState, setExecutionState] = useState<ExecutionState>('idle');
  const [diagnostics, setDiagnostics] = useState<CompilerDiagnostic[]>([]);
  const [executionTimeMs, setExecutionTimeMs] = useState<number>(0);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [activeTemplateId, setActiveTemplateId] = useState<string>('interactive-cin');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(window.innerWidth >= 1024);
  const [sidebarWidth, setSidebarWidth] = useState<number>(245);
  const [splitRatio, setSplitRatio] = useState<number>(50); // percentage for editor
  const [isDraggingSplit, setIsDraggingSplit] = useState<boolean>(false);
  const [isDraggingSidebar, setIsDraggingSidebar] = useState<boolean>(false);
  const [autoSavedTime, setAutoSavedTime] = useState<string | null>(null);

  // Modals state
  const [snippetsOpen, setSnippetsOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  // Compiler & Editor Settings
  const [compilerSettings, setCompilerSettings] = useState<CompilerSettings>({
    cppStandard: 'c++20',
    optimization: '-O0',
    enableWall: true,
    enableWextra: false,
    fontSize: 14,
    tabSize: 4,
    wordWrap: 'on',
    autoSave: true,
  });

  // Mobile layout state: 'editor', 'terminal', 'split'
  const [activeMobileTab, setActiveMobileTab] = useState<'editor' | 'terminal' | 'split'>('editor');

  // Theme state
  const [themeId, setThemeId] = useState<ThemeId>('slate');
  const [customColors, setCustomColors] = useState<CustomThemeColors>({
    accentColor: '#10b981',
    bgApp: '#0d0e12',
    bgPanel: '#13151c',
    bgSidebar: '#090a0d',
    textColor: '#f4f4f5',
    borderColor: '#1f222e',
  });

  const activeThemeConfig = getEffectiveTheme(themeId, customColors);

  const mainContainerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);

  const terminalRef = useRef<{
    write: (data: string) => void;
    clear: () => void;
    writeln: (data: string) => void;
  } | null>(null);

  const workerManagerRef = useRef<CppWorkerManager | null>(null);

  // Auto offline save to localStorage when files change
  useEffect(() => {
    if (!compilerSettings.autoSave) return;
    const timer = setTimeout(() => {
      saveWorkspaceToLocalStorage(files, activeFileId);
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setAutoSavedTime(timeStr);
    }, 600);

    return () => clearTimeout(timer);
  }, [files, activeFileId, compilerSettings.autoSave]);

  // Initialize Worker Manager
  useEffect(() => {
    const manager = new CppWorkerManager({
      onStdout: (text) => {
        terminalRef.current?.write(text);
      },
      onStderr: (text) => {
        terminalRef.current?.write(`\x1b[31m${text}\x1b[0m`);
      },
      onDiagnostics: (diags) => {
        setDiagnostics(diags);
      },
      onStatusChange: (state) => {
        setExecutionState(state);
      },
      onWaitingForInput: () => {
        setExecutionState('running');
      },
      onFinished: (exitCode, execTime) => {
        setExecutionTimeMs(execTime);
        if (exitCode === 0) {
          terminalRef.current?.writeln('\r\n\x1b[32m[Process exited with code 0]\x1b[0m');
        } else {
          terminalRef.current?.writeln(`\r\n\x1b[31m[Process exited with code ${exitCode}]\x1b[0m`);
        }
      }
    });

    workerManagerRef.current = manager;
    manager.startWorker();

    return () => {
      manager.terminate();
    };
  }, []);

  const activeFile = files.find((f) => f.id === activeFileId) || files[0];

  // Active file content change handler
  const handleContentChange = (newContent: string) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === activeFileId ? { ...f, content: newContent } : f))
    );
  };

  // Format current file code
  const handleFormatCode = useCallback(() => {
    if (!activeFile) return;
    const formatted = formatCppCode(activeFile.content, compilerSettings.tabSize);
    handleContentChange(formatted);
  }, [activeFile, compilerSettings.tabSize]);

  // Insert code snippet into active file
  const handleInsertSnippet = (snippetCode: string) => {
    if (!activeFile) return;
    const updatedContent = activeFile.content
      ? `${activeFile.content.trim()}\n\n${snippetCode}`
      : snippetCode;
    handleContentChange(updatedContent);
  };

  // Run C / C++ compilation & execution
  const handleRun = useCallback(() => {
    if (!workerManagerRef.current) return;
    setDiagnostics([]);
    terminalRef.current?.clear();
    terminalRef.current?.writeln('\x1b[33m[Compiling & Executing C/C++ Source Code...]\x1b[0m\n');
    workerManagerRef.current.compileAndRun(files, activeFileId);

    // On mobile, switch to terminal view automatically when user runs code
    if (window.innerWidth < 768) {
      setActiveMobileTab('terminal');
    }
  }, [files, activeFileId]);

  // Stop current process
  const handleStop = useCallback(() => {
    workerManagerRef.current?.terminate();
  }, []);

  // Clear Terminal Output
  const handleClearConsole = useCallback(() => {
    terminalRef.current?.clear();
  }, []);

  // Save single active file directly to user PC
  const handleSaveActiveFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Save all workspace files as a .zip archive
  const handleSaveProjectZip = async () => {
    const zip = new JSZip();
    files.forEach((file) => {
      zip.file(file.name, file.content);
    });
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cpp_workspace.zip';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Import local file into VFS
  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (typeof content === 'string') {
        const cleanName = sanitizeFileName(file.name);
        const isHeader = cleanName.endsWith('.h') || cleanName.endsWith('.hpp');
        const newFile: VFile = {
          id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          name: cleanName,
          content,
          isHeader,
          isMain: cleanName === 'main.cpp' || cleanName === 'main.c',
        };

        setFiles((prev) => {
          // Replace if filename already exists, otherwise append
          const existsIndex = prev.findIndex((f) => f.name === cleanName);
          if (existsIndex >= 0) {
            const updated = [...prev];
            updated[existsIndex] = newFile;
            return updated;
          }
          return [...prev, newFile];
        });
        setActiveFileId(newFile.id);
      }
    };
    reader.readAsText(file);
  };

  // Reset workspace to defaults
  const handleResetWorkspace = () => {
    clearWorkspaceLocalStorage();
    const defaultFiles = createDefaultFiles();
    setFiles(defaultFiles);
    setActiveFileId(defaultFiles[0].id);
    setDiagnostics([]);
    terminalRef.current?.clear();
    terminalRef.current?.writeln('\x1b[32m[Workspace reset to defaults]\x1b[0m\r\n');
  };

  // Keyboard shortcut listener (Ctrl+Enter / Cmd+Enter to run, Ctrl+Alt+F / Cmd+Alt+F to format)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (executionState !== 'compiling' && executionState !== 'running') {
          handleRun();
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleFormatCode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleRun, handleFormatCode, executionState]);

  // Handle template selection
  const handleSelectTemplate = (template: CppTemplate) => {
    const newFiles: VFile[] = template.files.map((f, idx) => ({
      id: `tmpl-${template.id}-${idx}`,
      name: f.name,
      content: f.content,
      isMain: f.isMain,
      isHeader: f.isHeader
    }));

    setFiles(newFiles);
    const mainF = newFiles.find((f) => f.isMain) || newFiles[0];
    setActiveFileId(mainF.id);
    setActiveTemplateId(template.id);
    setDiagnostics([]);
    terminalRef.current?.clear();
    terminalRef.current?.writeln(`\x1b[32m[Loaded ${template.language.toUpperCase()} Template: ${template.name}]\x1b[0m\r\n`);
  };

  // Add new virtual file
  const handleAddFile = (name: string, isHeader: boolean) => {
    const cleanName = sanitizeFileName(name);
    const isCFile = cleanName.endsWith('.c');
    const newFile: VFile = {
      id: `file-${Date.now()}`,
      name: cleanName,
      isHeader,
      content: isHeader
        ? `#ifndef ${cleanName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}\n#define ${cleanName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}\n\n// Header declarations\n\n#endif\n`
        : isCFile
        ? `#include <stdio.h>\n#include <stdlib.h>\n\nint main() {\n    printf("Hello from C program!\\n");\n    return 0;\n}\n`
        : `#include <iostream>\n\nusing namespace std;\n\nint main() {\n    cout << "Hello from C++ program!" << endl;\n    return 0;\n}\n`
    };

    setFiles((prev) => [...prev, newFile]);
    setActiveFileId(newFile.id);
  };

  // Delete virtual file
  const handleDeleteFile = (id: string) => {
    if (files.length <= 1) return;
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (activeFileId === id) {
      const remaining = files.filter((f) => f.id !== id);
      setActiveFileId(remaining[0].id);
    }
  };

  // Copy code to clipboard
  const handleCopyCode = () => {
    if (activeFile) {
      navigator.clipboard.writeText(activeFile.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // Handle Stdin from terminal
  const handleStdin = (input: string) => {
    workerManagerRef.current?.sendStdin(input);
  };

  // --- Resizing Handlers ---
  const handleSplitMouseMove = useCallback((e: MouseEvent) => {
    if (isDraggingSplit && workspaceRef.current) {
      const rect = workspaceRef.current.getBoundingClientRect();
      const isHorizontal = window.innerWidth >= 768; // md breakpoint

      if (isHorizontal) {
        const relativeX = e.clientX - rect.left;
        let percentage = (relativeX / rect.width) * 100;
        if (percentage < 15) percentage = 15;
        if (percentage > 85) percentage = 85;
        setSplitRatio(percentage);
      } else {
        const relativeY = e.clientY - rect.top;
        let percentage = (relativeY / rect.height) * 100;
        if (percentage < 15) percentage = 15;
        if (percentage > 85) percentage = 85;
        setSplitRatio(percentage);
      }
    }

    if (isDraggingSidebar && mainContainerRef.current) {
      const rect = mainContainerRef.current.getBoundingClientRect();
      let newWidth = e.clientX - rect.left;
      if (newWidth < 160) newWidth = 160;
      if (newWidth > 380) newWidth = 380;
      setSidebarWidth(newWidth);
    }
  }, [isDraggingSplit, isDraggingSidebar]);

  const handleSplitTouchMove = useCallback((e: TouchEvent) => {
    if (e.touches.length === 0) return;
    const touch = e.touches[0];
    if (isDraggingSplit && workspaceRef.current) {
      const rect = workspaceRef.current.getBoundingClientRect();
      const isHorizontal = window.innerWidth >= 768;

      if (isHorizontal) {
        const relativeX = touch.clientX - rect.left;
        let percentage = (relativeX / rect.width) * 100;
        if (percentage < 15) percentage = 15;
        if (percentage > 85) percentage = 85;
        setSplitRatio(percentage);
      } else {
        const relativeY = touch.clientY - rect.top;
        let percentage = (relativeY / rect.height) * 100;
        if (percentage < 15) percentage = 15;
        if (percentage > 85) percentage = 85;
        setSplitRatio(percentage);
      }
    }
    if (isDraggingSidebar && mainContainerRef.current) {
      const rect = mainContainerRef.current.getBoundingClientRect();
      let newWidth = touch.clientX - rect.left;
      if (newWidth < 160) newWidth = 160;
      if (newWidth > 380) newWidth = 380;
      setSidebarWidth(newWidth);
    }
  }, [isDraggingSplit, isDraggingSidebar]);

  const handleMouseUp = useCallback(() => {
    setIsDraggingSplit(false);
    setIsDraggingSidebar(false);
  }, []);

  useEffect(() => {
    if (isDraggingSplit || isDraggingSidebar) {
      window.addEventListener('mousemove', handleSplitMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleSplitTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleSplitMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleSplitTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDraggingSplit, isDraggingSidebar, handleSplitMouseMove, handleSplitTouchMove, handleMouseUp]);

  return (
    <div
      className="flex flex-col h-screen w-screen font-sans overflow-hidden select-none transition-colors duration-200"
      style={{
        backgroundColor: activeThemeConfig.bgApp,
        color: activeThemeConfig.textPrimary,
        ['--theme-bg-app' as any]: activeThemeConfig.bgApp,
        ['--theme-bg-panel' as any]: activeThemeConfig.bgPanel,
        ['--theme-bg-sidebar' as any]: activeThemeConfig.bgSidebar,
        ['--theme-border' as any]: activeThemeConfig.borderColor,
        ['--theme-text' as any]: activeThemeConfig.textPrimary,
        ['--theme-accent' as any]: activeThemeConfig.accentColor,
      }}
    >
      {/* Header bar */}
      <Header
        executionState={executionState}
        onRun={handleRun}
        onStop={handleStop}
        onClearConsole={handleClearConsole}
        onSelectTemplate={handleSelectTemplate}
        activeTemplateId={activeTemplateId}
        onCopyAllCode={handleCopyCode}
        isCopied={isCopied}
        executionTimeMs={executionTimeMs}
        currentThemeId={themeId}
        onSelectTheme={setThemeId}
        customColors={customColors}
        onUpdateCustomColors={setCustomColors}
        onSaveActiveFile={handleSaveActiveFile}
        onSaveProjectZip={handleSaveProjectZip}
        activeFileName={activeFile?.name || 'main.cpp'}
        activeMobileTab={activeMobileTab}
        onChangeMobileTab={setActiveMobileTab}
        onFormatCode={handleFormatCode}
        onOpenSnippets={() => setSnippetsOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        autoSavedTime={autoSavedTime}
      />

      {/* Mobile Workspace Toggle Bar (visible on small screens < 768px) */}
      <div className="md:hidden bg-[var(--theme-bg-panel,#13151c)] border-b border-[var(--theme-border,#1f222e)] px-2 py-1.5 flex items-center justify-between text-xs select-none">
        <div className="flex items-center space-x-1 w-full justify-center">
          <button
            onClick={() => setActiveMobileTab('editor')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeMobileTab === 'editor'
                ? 'bg-emerald-500 text-zinc-950 font-bold'
                : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Code Editor</span>
          </button>

          <button
            onClick={() => setActiveMobileTab('terminal')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeMobileTab === 'terminal'
                ? 'bg-emerald-500 text-zinc-950 font-bold'
                : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <TerminalIcon className="w-3.5 h-3.5" />
            <span>Output</span>
          </button>

          <button
            onClick={() => setActiveMobileTab('split')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeMobileTab === 'split'
                ? 'bg-emerald-500 text-zinc-950 font-bold'
                : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            <span>Split</span>
          </button>
        </div>
      </div>

      {/* Main App Canvas */}
      <div ref={mainContainerRef} className="flex-1 flex overflow-hidden relative">
        {/* Floating Toggle VFS Sidebar button when closed */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="absolute bottom-3 left-3 z-30 p-2 rounded-lg bg-zinc-900/95 border border-zinc-800 text-zinc-400 hover:text-emerald-400 shadow-2xl backdrop-blur transition-all flex items-center gap-1.5 text-xs font-semibold"
            title="Open VFS Sidebar"
          >
            <Sidebar className="w-4 h-4" />
            <span className="hidden sm:inline">Sidebar</span>
          </button>
        )}

        {/* VFS Sidebar Pane */}
        {sidebarOpen && (
          <div
            style={{ width: `${sidebarWidth}px` }}
            className="h-full flex-shrink-0 relative group z-20 bg-[var(--theme-bg-sidebar,#090a0d)]"
          >
            <VfsSidebar
              files={files}
              activeFileId={activeFileId}
              onSelectFile={(id) => setActiveFileId(id)}
              diagnostics={diagnostics}
              onAddFileClick={() => {
                const fileCount = files.length;
                handleAddFile(`module${fileCount}.cpp`, false);
              }}
              onImportFile={handleImportFile}
              onMinimize={() => setSidebarOpen(false)}
            />
            {/* Sidebar Drag Resizer Handle */}
            <div
              onMouseDown={() => setIsDraggingSidebar(true)}
              onTouchStart={() => setIsDraggingSidebar(true)}
              onDoubleClick={() => setSidebarWidth(245)}
              className="absolute right-0 top-0 bottom-0 w-1.5 hover:w-2 bg-transparent hover:bg-emerald-500/50 cursor-col-resize z-20 transition-all flex items-center justify-center group-hover:bg-zinc-800/60"
              title="Drag to resize sidebar (Double click to reset)"
            >
              <div className="w-0.5 h-6 bg-zinc-600 rounded-full group-hover:bg-emerald-400" />
            </div>
          </div>
        )}

        {/* Workspace: Resizable Monaco Editor (Left/Top) & Xterm Terminal (Right/Bottom) */}
        <div ref={workspaceRef} className="flex-1 flex flex-col md:flex-row min-w-0 h-full overflow-hidden relative">
          {/* Editor Panel */}
          <div
            style={{
              flexBasis: window.innerWidth < 768 && activeMobileTab !== 'split' ? '100%' : `${splitRatio}%`,
              maxWidth: window.innerWidth < 768 && activeMobileTab !== 'split' ? '100%' : `${splitRatio}%`,
              display: window.innerWidth < 768 && activeMobileTab === 'terminal' ? 'none' : 'flex'
            }}
            className="flex-1 flex flex-col min-w-0 h-full border-r border-[var(--theme-border,#1f222e)] overflow-hidden"
          >
            <FileTabs
              files={files}
              activeFileId={activeFileId}
              onSelectFile={(id) => setActiveFileId(id)}
              onAddFile={handleAddFile}
              onDeleteFile={handleDeleteFile}
            />
            <div className="flex-1 min-h-0 relative">
              <MonacoEditorWrapper
                content={activeFile?.content || ''}
                onChange={handleContentChange}
                fileName={activeFile?.name || 'main.cpp'}
                diagnostics={diagnostics}
                themeConfig={activeThemeConfig}
                fontSize={compilerSettings.fontSize}
                tabSize={compilerSettings.tabSize}
                wordWrap={compilerSettings.wordWrap}
              />
            </div>
            {/* Editor Footer / Keyboard Hint */}
            <div className="bg-[var(--theme-bg-panel,#13151c)] px-3 py-1 border-t border-[var(--theme-border,#1f222e)] text-[11px] text-zinc-400 font-mono flex items-center justify-between">
              <span className="hidden sm:inline">
                Press <kbd className="px-1 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">Ctrl</kbd> + <kbd className="px-1 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">Enter</kbd> to run | <kbd className="px-1 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">Ctrl</kbd> + <kbd className="px-1 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">Alt</kbd> + <kbd className="px-1 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300">F</kbd> to format
              </span>
              <span>Standard: {compilerSettings.cppStandard.toUpperCase()}</span>
            </div>
          </div>

          {/* Interactive Splitter Drag Handle (visible in desktop or split view) */}
          <div
            onMouseDown={() => setIsDraggingSplit(true)}
            onTouchStart={() => setIsDraggingSplit(true)}
            onDoubleClick={() => setSplitRatio(50)}
            style={{
              display: window.innerWidth < 768 && activeMobileTab !== 'split' ? 'none' : 'flex'
            }}
            className={`
              relative z-20 flex-shrink-0 items-center justify-center transition-all select-none
              md:w-2 md:h-full md:cursor-col-resize
              w-full h-2 cursor-row-resize
              ${isDraggingSplit ? 'bg-emerald-500/80 shadow-lg shadow-emerald-950' : 'bg-zinc-900/90 hover:bg-emerald-500/60 border-zinc-800'}
            `}
            title="Drag to resize Editor vs Output Console (Double click to reset 50/50)"
          >
            <div className="hidden md:flex flex-col items-center gap-0.5 text-zinc-400 hover:text-emerald-300">
              <GripVertical className="w-3.5 h-3.5" />
            </div>
            <div className="flex md:hidden items-center gap-0.5 text-zinc-400 hover:text-emerald-300">
              <GripHorizontal className="w-3.5 h-3.5" />
            </div>

            {/* Floating ratio tooltip during drag */}
            {isDraggingSplit && (
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-950 border border-emerald-500/60 text-emerald-400 font-mono text-[10px] px-2 py-0.5 rounded shadow-xl pointer-events-none z-50 whitespace-nowrap">
                Editor: {Math.round(splitRatio)}% | Output: {Math.round(100 - splitRatio)}%
              </div>
            )}
          </div>

          {/* Output Terminal Panel */}
          <div
            style={{
              flexBasis: window.innerWidth < 768 && activeMobileTab !== 'split' ? '100%' : `${100 - splitRatio}%`,
              maxWidth: window.innerWidth < 768 && activeMobileTab !== 'split' ? '100%' : `${100 - splitRatio}%`,
              display: window.innerWidth < 768 && activeMobileTab === 'editor' ? 'none' : 'flex'
            }}
            className="flex-1 flex flex-col min-w-0 h-full overflow-hidden"
          >
            <XtermTerminal
              onStdin={handleStdin}
              executionState={executionState}
              terminalRef={terminalRef}
              themeConfig={activeThemeConfig}
            />
          </div>
        </div>
      </div>

      {/* Code Snippets Library Modal */}
      <CodeSnippetsModal
        isOpen={snippetsOpen}
        onClose={() => setSnippetsOpen(false)}
        onInsertSnippet={handleInsertSnippet}
      />

      {/* IDE & Compiler Settings Modal */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={compilerSettings}
        onUpdateSettings={setCompilerSettings}
        onResetWorkspace={handleResetWorkspace}
      />

      {/* Footer bar at the very bottom of the page */}
      <Footer
        executionState={executionState}
        activeFileName={activeFile?.name || 'main.cpp'}
        executionTimeMs={executionTimeMs}
      />
    </div>
  );
}
