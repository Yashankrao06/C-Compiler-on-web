import React from 'react';
import { X, Settings, RotateCcw, Save, Code2, Sliders } from 'lucide-react';

export interface CompilerSettings {
  cppStandard: 'c++20' | 'c++17' | 'c++14' | 'c++11' | 'c11' | 'c99';
  optimization: '-O0' | '-O2' | '-O3' | '-Os';
  enableWall: boolean;
  enableWextra: boolean;
  fontSize: number;
  tabSize: number;
  wordWrap: 'on' | 'off';
  autoSave: boolean;
}

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: CompilerSettings;
  onUpdateSettings: (newSettings: CompilerSettings) => void;
  onResetWorkspace: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetWorkspace,
}) => {
  if (!isOpen) return null;

  const handleChange = <K extends keyof CompilerSettings>(key: K, value: CompilerSettings[K]) => {
    onUpdateSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden text-zinc-200">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/90">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800/50 text-emerald-400">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-zinc-100">IDE & Compiler Settings</h3>
              <p className="text-[11px] text-zinc-400">Customize editor preferences and C/C++ compiler flags</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto max-h-[70vh] text-xs">
          {/* Editor Preferences */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold border-b border-zinc-800 pb-1.5">
              <Code2 className="w-3.5 h-3.5" />
              <span>Editor Preferences</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 font-medium mb-1">Font Size ({settings.fontSize}px)</label>
                <input
                  type="range"
                  min={11}
                  max={22}
                  step={1}
                  value={settings.fontSize}
                  onChange={(e) => handleChange('fontSize', Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-zinc-400 font-medium mb-1">Tab Indent Size</label>
                <select
                  value={settings.tabSize}
                  onChange={(e) => handleChange('tabSize', Number(e.target.value))}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value={2}>2 Spaces</option>
                  <option value={4}>4 Spaces</option>
                  <option value={8}>8 Spaces</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 font-medium mb-1">Word Wrapping</label>
                <select
                  value={settings.wordWrap}
                  onChange={(e) => handleChange('wordWrap', e.target.value as 'on' | 'off')}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="on">On (Soft Wrap)</option>
                  <option value="off">Off (Horizontal Scroll)</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 font-medium mb-1">Auto Offline Storage Save</label>
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="checkbox"
                    id="autoSaveCheckbox"
                    checked={settings.autoSave}
                    onChange={(e) => handleChange('autoSave', e.target.checked)}
                    className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                  />
                  <label htmlFor="autoSaveCheckbox" className="text-zinc-300 font-medium cursor-pointer">
                    Enable Auto-Save
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Compiler Standard & Flags */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold border-b border-zinc-800 pb-1.5">
              <Sliders className="w-3.5 h-3.5" />
              <span>Compiler Standards & Flags</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 font-medium mb-1">Language Standard</label>
                <select
                  value={settings.cppStandard}
                  onChange={(e) => handleChange('cppStandard', e.target.value as CompilerSettings['cppStandard'])}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="c++20">ISO C++20 Standard (-std=c++20)</option>
                  <option value="c++17">ISO C++17 Standard (-std=c++17)</option>
                  <option value="c++14">ISO C++14 Standard (-std=c++14)</option>
                  <option value="c++11">ISO C++11 Standard (-std=c++11)</option>
                  <option value="c11">ISO C11 Standard (-std=c11)</option>
                  <option value="c99">ISO C99 Standard (-std=c99)</option>
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 font-medium mb-1">Optimization Flag</label>
                <select
                  value={settings.optimization}
                  onChange={(e) => handleChange('optimization', e.target.value as CompilerSettings['optimization'])}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-emerald-500"
                >
                  <option value="-O0">-O0 (No Optimization, Fast Compile)</option>
                  <option value="-O2">-O2 (Standard Optimization)</option>
                  <option value="-O3">-O3 (Full Aggressive Optimization)</option>
                  <option value="-Os">-Os (Optimize for Binary Size)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="wallFlag"
                  checked={settings.enableWall}
                  onChange={(e) => handleChange('enableWall', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                />
                <label htmlFor="wallFlag" className="text-zinc-300 font-mono text-[11px] cursor-pointer">
                  -Wall (Enable all common compiler warnings)
                </label>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="wextraFlag"
                  checked={settings.enableWextra}
                  onChange={(e) => handleChange('enableWextra', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                />
                <label htmlFor="wextraFlag" className="text-zinc-300 font-mono text-[11px] cursor-pointer">
                  -Wextra (Enable additional detailed diagnostic warnings)
                </label>
              </div>
            </div>
          </div>

          {/* Reset Workspace */}
          <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
            <div>
              <div className="font-semibold text-zinc-200">Reset Workspace</div>
              <p className="text-[11px] text-zinc-400">Restore default main.cpp file and clear offline storage cache</p>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to reset all files to default? Unsaved changes will be cleared.')) {
                  onResetWorkspace();
                  onClose();
                }
              }}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-red-950/80 hover:bg-red-900 border border-red-800/50 text-red-300 rounded font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset VFS</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-950/80 flex justify-end">
          <button
            onClick={onClose}
            className="flex items-center space-x-1.5 px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Apply &amp; Save</span>
          </button>
        </div>
      </div>
    </div>
  );
};
