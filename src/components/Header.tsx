import React, { useState, useEffect } from 'react';
import {
  Play,
  Square,
  Code2,
  Trash2,
  Copy,
  Check,
  ChevronDown,
  Cpu,
  Download,
  FolderArchive,
  Zap,
  X,
  Menu,
  Wand2,
  Settings,
  Code,
  HardDrive,
  Wifi,
  WifiOff
} from 'lucide-react';
import { ExecutionState, CppTemplate } from '../types';
import { CPP_TEMPLATES } from '../data/cppTemplates';
import { ThemeSelector } from './ThemeSelector';
import { ThemeId, CustomThemeColors } from '../theme/themeConfig';

interface HeaderProps {
  executionState: ExecutionState;
  onRun: () => void;
  onStop: () => void;
  onClearConsole: () => void;
  onSelectTemplate: (template: CppTemplate) => void;
  activeTemplateId: string;
  onCopyAllCode: () => void;
  isCopied: boolean;
  executionTimeMs: number;
  currentThemeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  customColors: CustomThemeColors;
  onUpdateCustomColors: (colors: CustomThemeColors) => void;
  onSaveActiveFile: () => void;
  onSaveProjectZip: () => void;
  activeFileName: string;
  activeMobileTab: 'editor' | 'terminal' | 'split';
  onChangeMobileTab: (tab: 'editor' | 'terminal' | 'split') => void;
  onFormatCode: () => void;
  onOpenSnippets: () => void;
  onOpenSettings: () => void;
  autoSavedTime: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  executionState,
  onRun,
  onStop,
  onClearConsole,
  onSelectTemplate,
  activeTemplateId,
  onCopyAllCode,
  isCopied,
  executionTimeMs,
  currentThemeId,
  onSelectTheme,
  customColors,
  onUpdateCustomColors,
  onSaveActiveFile,
  onSaveProjectZip,
  activeFileName,
  activeMobileTab: _activeMobileTab,
  onChangeMobileTab: _onChangeMobileTab,
  onFormatCode,
  onOpenSnippets,
  onOpenSettings,
  autoSavedTime,
}) => {
  const [showServerlessInfo, setShowServerlessInfo] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const isRunning = executionState === 'compiling' || executionState === 'running';

  return (
    <>
      <header className="bg-[var(--theme-bg-panel,#13151c)] border-b border-[var(--theme-border,#1f222e)] px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-zinc-200 select-none">
        {/* Brand & Title */}
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[var(--theme-bg-app,#0d0e12)] border border-[var(--theme-border,#1f222e)] flex items-center justify-center text-[var(--theme-accent,#10b981)] shadow-sm flex-shrink-0">
            <Code2 className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5 flex-wrap">
              <h1 className="font-bold tracking-wide text-zinc-100 text-sm sm:text-base truncate">
                C / C++ IDE
              </h1>
              <button
                onClick={() => setShowServerlessInfo(true)}
                className="inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-800/40 text-emerald-400 hover:bg-emerald-900/60 transition-colors cursor-pointer"
                title="Click for Serverless Execution details"
              >
                <Zap className="w-2.5 h-2.5 fill-current" />
                <span className="hidden xs:inline">100% Serverless</span>
              </button>

              {/* Offline / Online Status Badge */}
              <span
                className={`inline-flex items-center gap-1 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border transition-colors ${
                  isOnline
                    ? 'bg-zinc-900/80 text-emerald-400 border-zinc-800'
                    : 'bg-amber-950/80 text-amber-400 border-amber-800/60'
                }`}
                title={isOnline ? 'Online - PWA Offline Caching Enabled' : 'Offline Mode Active - All features run 100% client-side'}
              >
                {isOnline ? <Wifi className="w-2.5 h-2.5" /> : <WifiOff className="w-2.5 h-2.5 text-amber-400" />}
                <span className="hidden sm:inline">{isOnline ? 'Offline Ready' : 'Offline Mode'}</span>
              </span>

              {/* Auto-Save Indicator Badge */}
              {autoSavedTime && (
                <span className="hidden xl:inline-flex items-center gap-1 text-[9px] font-mono text-zinc-400 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
                  <HardDrive className="w-2.5 h-2.5 text-emerald-400" />
                  Saved {autoSavedTime}
                </span>
              )}
            </div>
            <p className="text-[10px] sm:text-[11px] text-zinc-400 font-medium truncate hidden md:block">
              In-Browser Client-Side Web Worker Execution Engine
            </p>
          </div>
        </div>

        {/* Desktop Controls */}
        <div className="hidden lg:flex items-center space-x-1.5">
          {/* Format Code */}
          <button
            onClick={onFormatCode}
            className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
            title="Format active C/C++ source code (Ctrl+Alt+F)"
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Format</span>
          </button>

          {/* Snippets Library */}
          <button
            onClick={onOpenSnippets}
            className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
            title="Open C / C++ Code Snippets library"
          >
            <Code className="w-3.5 h-3.5 text-emerald-400" />
            <span>Snippets</span>
          </button>

          {/* Templates Dropdown */}
          <div className="relative group">
            <div className="flex items-center space-x-1.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-300 cursor-pointer transition-colors">
              <Cpu className="w-3.5 h-3.5 text-emerald-500" />
              <span>Templates</span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
            </div>
            <div className="absolute left-0 top-full mt-1.5 w-72 bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl py-1.5 z-50 hidden group-hover:block transition-all max-h-96 overflow-y-auto">
              <div className="px-3 py-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-wider border-b border-zinc-800/80">
                Preset C &amp; C++ Programs
              </div>
              {CPP_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.id}
                  onClick={() => onSelectTemplate(tmpl)}
                  className={`w-full text-left px-3 py-2 text-xs flex flex-col hover:bg-zinc-800/80 transition-colors ${
                    activeTemplateId === tmpl.id ? 'bg-emerald-950/50 text-emerald-400 font-semibold' : 'text-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="font-medium">{tmpl.name}</span>
                    <span
                      className={`text-[9px] font-mono font-bold px-1 py-0.2 rounded border ${
                        tmpl.language === 'c'
                          ? 'bg-blue-950/80 text-blue-400 border-blue-800/50'
                          : 'bg-emerald-950/80 text-emerald-400 border-emerald-800/50'
                      }`}
                    >
                      {tmpl.language.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-[10px] text-zinc-500 line-clamp-1">{tmpl.description}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Theme Selector */}
          <ThemeSelector
            currentThemeId={currentThemeId}
            onSelectTheme={onSelectTheme}
            customColors={customColors}
            onUpdateCustomColors={onUpdateCustomColors}
          />

          {/* IDE Settings */}
          <button
            onClick={onOpenSettings}
            className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
            title="Configure editor & compiler flags"
          >
            <Settings className="w-3.5 h-3.5 text-zinc-400" />
            <span>Settings</span>
          </button>

          {/* Save Active File */}
          <button
            onClick={onSaveActiveFile}
            className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
            title={`Download ${activeFileName} to your computer`}
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Save File</span>
          </button>

          {/* Save Full Project ZIP */}
          <button
            onClick={onSaveProjectZip}
            className="flex items-center space-x-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
            title="Download entire project workspace as ZIP"
          >
            <FolderArchive className="w-3.5 h-3.5 text-blue-400" />
            <span>Save .ZIP</span>
          </button>

          {/* Copy code button */}
          <button
            onClick={onCopyAllCode}
            className="p-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded-lg transition-colors"
            title="Copy active code"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-zinc-400" />}
          </button>

          {/* Clear output button */}
          <button
            onClick={onClearConsole}
            className="p-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded-lg transition-colors"
            title="Clear terminal output"
          >
            <Trash2 className="w-3.5 h-3.5 text-zinc-400" />
          </button>
        </div>

        {/* Run / Stop & Mobile Menu Button */}
        <div className="flex items-center space-x-2">
          {/* Execution Status Badge */}
          <div className="hidden sm:flex items-center space-x-1.5 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-lg text-xs font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                executionState === 'compiling'
                  ? 'bg-amber-400 animate-pulse'
                  : executionState === 'running'
                  ? 'bg-emerald-400 animate-ping'
                  : executionState === 'error'
                  ? 'bg-red-400'
                  : 'bg-zinc-500'
              }`}
            />
            <span className="text-zinc-300 capitalize text-[11px] font-medium">
              {executionState === 'compiling' && 'Compiling'}
              {executionState === 'running' && 'Running'}
              {executionState === 'idle' && 'Ready'}
              {executionState === 'error' && 'Error'}
            </span>
            {executionTimeMs > 0 && executionState === 'idle' && (
              <span className="text-[10px] text-zinc-500 border-l border-zinc-800 pl-1.5">
                {executionTimeMs}ms
              </span>
            )}
          </div>

          {/* Run / Stop Button */}
          {isRunning ? (
            <button
              onClick={onStop}
              className="flex items-center space-x-1.5 bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold px-3 sm:px-4 py-1.5 rounded-lg text-xs shadow-md transition-colors cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              onClick={onRun}
              className="flex items-center space-x-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold px-3 sm:px-4 py-1.5 rounded-lg text-xs shadow-md shadow-emerald-950/50 transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run</span>
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg hover:bg-zinc-800"
            title="Toggle Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Actions Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-zinc-900/95 border-b border-zinc-800 px-4 py-3 space-y-3 z-40 text-xs text-zinc-200 backdrop-blur">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                onFormatCode();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center space-x-2 bg-zinc-800 border border-zinc-700 py-2 rounded-lg text-amber-400 font-medium"
            >
              <Wand2 className="w-4 h-4" />
              <span>Format Code</span>
            </button>

            <button
              onClick={() => {
                onOpenSnippets();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center space-x-2 bg-zinc-800 border border-zinc-700 py-2 rounded-lg text-emerald-400 font-medium"
            >
              <Code className="w-4 h-4" />
              <span>Snippets</span>
            </button>

            <button
              onClick={() => {
                onOpenSettings();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center space-x-2 bg-zinc-800 border border-zinc-700 py-2 rounded-lg text-zinc-300 font-medium"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>

            <button
              onClick={() => {
                onSaveActiveFile();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center space-x-2 bg-zinc-800 border border-zinc-700 py-2 rounded-lg text-zinc-200 font-medium"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Save File</span>
            </button>

            <button
              onClick={() => {
                onSaveProjectZip();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center space-x-2 bg-zinc-800 border border-zinc-700 py-2 rounded-lg text-zinc-200 font-medium"
            >
              <FolderArchive className="w-4 h-4 text-blue-400" />
              <span>Save Project (.ZIP)</span>
            </button>

            <button
              onClick={() => {
                onClearConsole();
                setMobileMenuOpen(false);
              }}
              className="flex items-center justify-center space-x-2 bg-zinc-800 border border-zinc-700 py-2 rounded-lg text-zinc-200 font-medium"
            >
              <Trash2 className="w-4 h-4 text-zinc-400" />
              <span>Clear Terminal</span>
            </button>
          </div>

          <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
            <span className="text-zinc-400 font-medium">Theme Palette</span>
            <ThemeSelector
              currentThemeId={currentThemeId}
              onSelectTheme={onSelectTheme}
              customColors={customColors}
              onUpdateCustomColors={onUpdateCustomColors}
            />
          </div>
        </div>
      )}

      {/* Serverless Explanation Modal */}
      {showServerlessInfo && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 w-full max-w-md shadow-2xl text-zinc-200 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                <Zap className="w-4 h-4 fill-current" />
                <span>100% Serverless Execution</span>
              </div>
              <button
                onClick={() => setShowServerlessInfo(false)}
                className="text-zinc-400 hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-zinc-300 leading-relaxed">
              <p>
                <strong>Zero External Backend Server:</strong> All C and C++ code compilation, syntax error checking, diagnostic parsing, and program execution run <strong>entirely inside your browser</strong> using client-side Web Workers and WebAssembly.
              </p>
              <p>
                <strong>Infinite Loop Handling & Isolation:</strong> Execution runs in an isolated background thread that yields asynchronously, allowing non-blocking user interface interactions, real-time stdout streaming, and instant cancellation whenever you click <em>Stop</em>.
              </p>
              <p className="text-emerald-400 font-mono text-[11px] bg-emerald-950/50 p-2 rounded border border-emerald-800/40">
                ✓ Private &amp; Offline Ready: Your code never leaves your local browser session.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowServerlessInfo(false)}
                className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg text-xs"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
