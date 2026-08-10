import React, { useState, useRef } from 'react';
import { VFile, CompilerDiagnostic } from '../types';
import { FolderGit2, FileCode, FileText, AlertTriangle, CheckCircle2, Cpu, FilePlus, Sidebar, Upload, Search } from 'lucide-react';

interface VfsSidebarProps {
  files: VFile[];
  activeFileId: string;
  onSelectFile: (id: string) => void;
  diagnostics: CompilerDiagnostic[];
  onAddFileClick: () => void;
  onImportFile: (file: File) => void;
  onMinimize?: () => void;
}

export const VfsSidebar: React.FC<VfsSidebarProps> = ({
  files,
  activeFileId,
  onSelectFile,
  diagnostics,
  onAddFileClick,
  onImportFile,
  onMinimize
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const errors = diagnostics.filter((d) => d.severity === 'error');

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      for (let i = 0; i < e.target.files.length; i++) {
        onImportFile(e.target.files[i]);
      }
      e.target.value = '';
    }
  };

  return (
    <aside className="w-full h-full bg-zinc-950 border-r border-zinc-800/80 flex flex-col select-none text-zinc-300">
      {/* VFS Header */}
      <div className="p-3 border-b border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FolderGit2 className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">Virtual Filesystem</span>
        </div>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-blue-400 transition-colors"
            title="Import local file (.cpp, .c, .h)"
          >
            <Upload className="w-3.5 h-3.5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".cpp,.c,.h,.hpp,.txt"
            multiple
            className="hidden"
          />

          <button
            onClick={onAddFileClick}
            className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-emerald-400 transition-colors"
            title="Add new empty file"
          >
            <FilePlus className="w-3.5 h-3.5" />
          </button>

          {onMinimize && (
            <button
              onClick={onMinimize}
              className="p-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-emerald-400 transition-colors"
              title="Minimize sidebar"
            >
              <Sidebar className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Quick Search */}
      <div className="px-2.5 py-1.5 border-b border-zinc-800/60 bg-zinc-900/30">
        <div className="relative">
          <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Filter files..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900/90 border border-zinc-800 rounded pl-6 pr-2 py-1 text-[11px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* File Tree List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        <div className="text-[10px] uppercase font-mono font-semibold text-zinc-500 px-2 py-1 flex justify-between">
          <span>Project Files ({files.length})</span>
        </div>
        {filteredFiles.map((file) => {
          const isActive = file.id === activeFileId;
          const isHeader = file.name.endsWith('.h') || file.name.endsWith('.hpp');
          const fileErrors = errors.filter((e) => e.file === file.name);

          return (
            <button
              key={file.id}
              onClick={() => onSelectFile(file.id)}
              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono text-left transition-colors ${
                isActive
                  ? 'bg-emerald-950/80 border border-emerald-800/50 text-emerald-300 font-semibold'
                  : 'hover:bg-zinc-900/80 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                {isHeader ? (
                  <FileText className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-amber-500/70'}`} />
                ) : (
                  <FileCode className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-emerald-500/70'}`} />
                )}
                <span className="truncate">{file.name}</span>
              </div>
              <div className="flex items-center space-x-1">
                {file.isMain && (
                  <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-emerald-950 border border-emerald-800/40 text-emerald-400">
                    main
                  </span>
                )}
                {fileErrors.length > 0 && (
                  <span className="bg-red-950 text-red-400 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
                    {fileErrors.length}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Diagnostics / Error Summary Panel */}
      <div className="p-3 border-t border-zinc-800/80 bg-zinc-900/40">
        <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2 flex items-center justify-between">
          <span>Diagnostics</span>
          {errors.length === 0 ? (
            <span className="text-emerald-400 flex items-center gap-1 text-[10px]">
              <CheckCircle2 className="w-3 h-3" /> No Errors
            </span>
          ) : (
            <span className="text-red-400 flex items-center gap-1 text-[10px]">
              <AlertTriangle className="w-3 h-3" /> {errors.length} Error(s)
            </span>
          )}
        </div>

        {diagnostics.length > 0 ? (
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {diagnostics.map((diag, idx) => (
              <div
                key={idx}
                className={`p-2 rounded text-[11px] font-mono leading-tight border ${
                  diag.severity === 'error'
                    ? 'bg-red-950/40 border-red-900/50 text-red-200'
                    : 'bg-amber-950/40 border-amber-900/50 text-amber-200'
                }`}
              >
                <div className="font-bold flex items-center justify-between text-[10px]">
                  <span>{diag.file}:{diag.line}</span>
                  <span className="uppercase text-[9px]">{diag.severity}</span>
                </div>
                <div className="mt-0.5 line-clamp-2">{diag.message}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-[11px] text-zinc-500 italic">
            Code syntax is clean. Press Run to compile &amp; execute program.
          </div>
        )}
      </div>

      {/* Compiler Specs Info */}
      <div className="p-3 border-t border-zinc-800/80 bg-zinc-950 text-[11px] text-zinc-400 space-y-1">
        <div className="flex items-center space-x-1.5 font-semibold text-zinc-300">
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>Interactive Compute Engine</span>
        </div>
        <p className="text-[10px] text-zinc-500 leading-normal">
          Client-side isolated worker thread execution. Fast &amp; responsive.
        </p>
      </div>
    </aside>
  );
};
