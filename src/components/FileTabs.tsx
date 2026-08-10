import React, { useState } from 'react';
import { Plus, X, FileCode, FileText } from 'lucide-react';
import { VFile } from '../types';

interface FileTabsProps {
  files: VFile[];
  activeFileId: string;
  onSelectFile: (id: string) => void;
  onAddFile: (name: string, isHeader: boolean) => void;
  onDeleteFile: (id: string) => void;
}

export const FileTabs: React.FC<FileTabsProps> = ({
  files,
  activeFileId,
  onSelectFile,
  onAddFile,
  onDeleteFile
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [fileType, setFileType] = useState<'cpp' | 'c' | 'h'>('cpp');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    let name = newFileName.trim();
    const ext = fileType === 'h' ? '.h' : fileType === 'c' ? '.c' : '.cpp';
    if (!name.endsWith('.cpp') && !name.endsWith('.c') && !name.endsWith('.h') && !name.endsWith('.hpp')) {
      name += ext;
    }
    onAddFile(name, fileType === 'h');
    setNewFileName('');
    setShowAddModal(false);
  };

  return (
    <div className="bg-[var(--theme-bg-panel,#13151c)] border-b border-[var(--theme-border,#1f222e)] flex items-center justify-between px-2 text-xs select-none">
      {/* Scrollable File Tabs */}
      <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-1">
        {files.map((file) => {
          const isActive = file.id === activeFileId;
          const isHeader = file.name.endsWith('.h') || file.name.endsWith('.hpp');
          const isCFile = file.name.endsWith('.c');

          return (
            <div
              key={file.id}
              onClick={() => onSelectFile(file.id)}
              className={`group flex items-center space-x-2 px-3 py-1.5 rounded-t-md border-t border-x cursor-pointer transition-all ${
                isActive
                  ? 'bg-[var(--theme-bg-app,#0d0e12)] border-[var(--theme-border,#1f222e)] text-[var(--theme-accent,#10b981)] font-semibold border-b-2'
                  : 'bg-zinc-950/60 border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
              }`}
              style={{
                borderBottomColor: isActive ? 'var(--theme-accent, #10b981)' : 'transparent'
              }}
            >
              {isHeader ? (
                <FileText className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-zinc-500'}`} />
              ) : isCFile ? (
                <FileCode className={`w-3.5 h-3.5 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
              ) : (
                <FileCode className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
              )}
              <span className="font-mono text-xs tracking-tight">{file.name}</span>
              {file.isMain && (
                <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-emerald-950 text-emerald-400 font-sans border border-emerald-800/40">
                  main
                </span>
              )}

              {!file.isMain && files.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFile(file.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:text-red-400 rounded p-0.5 transition-opacity"
                  title="Delete file"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        {/* Add File Button */}
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-1 px-2.5 py-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 transition-colors ml-1"
          title="Add new C / C++ file or header"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-xs font-medium">New File</span>
        </button>
      </div>

      {/* Modal for adding new file */}
      {showAddModal && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 w-full max-w-md shadow-2xl text-zinc-200">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="font-bold text-sm text-zinc-100">Create New Virtual File</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  File Type
                </label>
                <div className="flex space-x-3 flex-wrap gap-y-2">
                  <label className="flex items-center space-x-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="fileType"
                      value="cpp"
                      checked={fileType === 'cpp'}
                      onChange={() => setFileType('cpp')}
                      className="accent-emerald-500"
                    />
                    <span>C++ Source (.cpp)</span>
                  </label>
                  <label className="flex items-center space-x-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="fileType"
                      value="c"
                      checked={fileType === 'c'}
                      onChange={() => setFileType('c')}
                      className="accent-blue-500"
                    />
                    <span>C Source (.c)</span>
                  </label>
                  <label className="flex items-center space-x-2 text-xs cursor-pointer">
                    <input
                      type="radio"
                      name="fileType"
                      value="h"
                      checked={fileType === 'h'}
                      onChange={() => setFileType('h')}
                      className="accent-amber-500"
                    />
                    <span>Header (.h)</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  File Name
                </label>
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder={fileType === 'c' ? 'main.c' : fileType === 'cpp' ? 'Utils.cpp' : 'Utils.h'}
                  autoFocus
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-zinc-800 text-xs text-zinc-400 hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition-colors"
                >
                  Create File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
