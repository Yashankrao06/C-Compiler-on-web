import React from 'react';
import { Github, Linkedin, Cpu, Code2, Terminal } from 'lucide-react';
import { ExecutionState } from '../types';

interface FooterProps {
  executionState: ExecutionState;
  activeFileName: string;
  executionTimeMs: number;
}

export const Footer: React.FC<FooterProps> = ({
  executionState,
  activeFileName,
  executionTimeMs,
}) => {
  return (
    <footer className="bg-[var(--theme-bg-panel,#13151c)] border-t border-[var(--theme-border,#1f222e)] px-4 py-1.5 flex flex-wrap items-center justify-between text-xs text-zinc-400 select-none z-30">
      {/* Left Section: Author Badge & Social Links */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2 bg-[var(--theme-bg-app,#0d0e12)] border border-[var(--theme-border,#1f222e)] px-2.5 py-0.5 rounded-md text-[11px]">
          <span className="text-zinc-400 font-medium">
            Created by <span className="text-zinc-100 font-semibold">Yashank Rao</span>
          </span>
          <div className="flex items-center space-x-2 border-l border-zinc-800/80 pl-2">
            <a
              href="https://github.com/yashankrao"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-emerald-400 transition-colors p-0.5 flex items-center gap-1"
              title="Yashank Rao on GitHub"
            >
              <Github className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px]">GitHub</span>
            </a>
            <a
              href="https://linkedin.com/in/yashank-rao"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-emerald-400 transition-colors p-0.5 flex items-center gap-1"
              title="Yashank Rao on LinkedIn"
            >
              <Linkedin className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px]">LinkedIn</span>
            </a>
          </div>
        </div>
      </div>

      {/* Middle/Right Section: Active File & Engine Info */}
      <div className="flex items-center space-x-3 text-[11px] font-mono text-zinc-500">
        <div className="hidden sm:flex items-center space-x-1.5">
          <Code2 className="w-3.5 h-3.5 text-emerald-500" />
          <span className="text-zinc-300 font-medium">{activeFileName}</span>
        </div>

        <span className="hidden sm:inline border-r border-zinc-800/80 h-3" />

        <div className="flex items-center space-x-1.5">
          <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          <span>C / C++ Client Engine</span>
        </div>

        {executionTimeMs > 0 && executionState === 'idle' && (
          <>
            <span className="border-r border-zinc-800/80 h-3" />
            <span className="text-emerald-400 text-[10px] font-bold">
              Execution: {executionTimeMs}ms
            </span>
          </>
        )}
      </div>
    </footer>
  );
};
