import React, { useEffect, useRef } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { Terminal as TerminalIcon, CornerDownLeft, Sparkles } from 'lucide-react';
import { ExecutionState } from '../types';
import { ThemeConfig } from '../theme/themeConfig';

interface XtermTerminalProps {
  onStdin: (input: string) => void;
  executionState: ExecutionState;
  terminalRef: React.MutableRefObject<{
    write: (data: string) => void;
    clear: () => void;
    writeln: (data: string) => void;
  } | null>;
  themeConfig: ThemeConfig;
}

export const XtermTerminal: React.FC<XtermTerminalProps> = ({
  onStdin,
  executionState,
  terminalRef,
  themeConfig,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);
  const inputBufferRef = useRef<string>('');

  useEffect(() => {
    if (!containerRef.current) return;

    const term = new Terminal({
      cursorBlink: true,
      cursorStyle: 'block',
      fontSize: 13,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
      lineHeight: 1.3,
      convertEol: true,
      theme: {
        background: themeConfig.terminalBg,
        foreground: themeConfig.terminalFg,
        cursor: themeConfig.accentColor,
        cursorAccent: themeConfig.terminalBg,
        selectionBackground: themeConfig.borderColor,
        black: '#18181b',
        red: '#ef4444',
        green: themeConfig.accentColor,
        yellow: '#f59e0b',
        blue: '#3b82f6',
        magenta: themeConfig.accentColor,
        cyan: '#06b6d4',
        white: '#f4f4f5',
        brightBlack: '#52525b',
        brightRed: '#f87171',
        brightGreen: themeConfig.accentColor,
        brightYellow: '#fbbf24',
        brightBlue: '#60a5fa',
        brightMagenta: themeConfig.accentColor,
        brightCyan: '#22d3ee',
        brightWhite: '#ffffff'
      }
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    fitAddon.fit();

    xtermRef.current = term;
    fitAddonRef.current = fitAddon;

    // Bridge methods to parent
    terminalRef.current = {
      write: (data: string) => term.write(data),
      writeln: (data: string) => term.writeln(data),
      clear: () => {
        term.clear();
        term.write('\x1b[H\x1b[2J');
      }
    };

    term.writeln('\x1b[32m[C / C++ Interactive Terminal Ready]\x1b[0m');
    term.writeln('\x1b[90mRun C or C++ code to view output or enter stdin input.\x1b[0m\n');

    // Handle user keystrokes for std::cin / scanf
    const dataDisposable = term.onData((data) => {
      for (let i = 0; i < data.length; i++) {
        const char = data[i];
        if (char === '\r') {
          // Enter key
          term.write('\r\n');
          const line = inputBufferRef.current;
          inputBufferRef.current = '';
          onStdin(line);
        } else if (char === '\x7f') {
          // Backspace
          if (inputBufferRef.current.length > 0) {
            inputBufferRef.current = inputBufferRef.current.slice(0, -1);
            term.write('\b \b');
          }
        } else if (char >= ' ' || char === '\t') {
          // Printable characters
          inputBufferRef.current += char;
          term.write(char);
        }
      }
    });

    // Auto-fit terminal on window or container resize
    const resizeObserver = new ResizeObserver(() => {
      try {
        fitAddon.fit();
      } catch (e) {
        // Ignore fit error if unmounted
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    const handleResize = () => {
      try {
        fitAddon.fit();
      } catch (e) {
        // Ignore fit error if unmounted
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      dataDisposable.dispose();
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      term.dispose();
    };
  }, [themeConfig.terminalBg, themeConfig.terminalFg, themeConfig.accentColor]);

  return (
    <div
      className="w-full h-full flex flex-col border-l border-[var(--theme-border,#1f222e)]"
      style={{ backgroundColor: themeConfig.terminalBg }}
    >
      {/* Terminal Bar Header */}
      <div className="bg-[var(--theme-bg-panel,#13151c)] px-3 py-2 border-b border-[var(--theme-border,#1f222e)] flex items-center justify-between text-xs select-none">
        <div className="flex items-center space-x-2">
          <TerminalIcon className="w-4 h-4" style={{ color: themeConfig.accentColor }} />
          <span className="font-bold text-zinc-200 tracking-wide">Interactive Terminal (cin / scanf / stdout)</span>
          {executionState === 'running' && (
            <span className="flex items-center space-x-1 text-[10px] text-amber-400 bg-amber-950/60 border border-amber-800/40 px-2 py-0.5 rounded font-mono animate-pulse">
              <CornerDownLeft className="w-3 h-3" />
              <span>Awaiting Stdin</span>
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2 text-[11px] text-zinc-500 font-mono">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" style={{ color: themeConfig.accentColor }} /> stdio stream
          </span>
        </div>
      </div>

      {/* Xterm Container */}
      <div ref={containerRef} className="flex-1 w-full h-full p-1 overflow-hidden" />
    </div>
  );
};
