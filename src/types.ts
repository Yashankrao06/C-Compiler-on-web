export interface VFile {
  id: string;
  name: string;
  content: string;
  isMain?: boolean;
  isHeader?: boolean;
}

export interface CompilerDiagnostic {
  file: string;
  line: number;
  column: number;
  message: string;
  severity: 'error' | 'warning' | 'info';
}

export type ExecutionState = 'idle' | 'compiling' | 'running' | 'terminated' | 'error';

export interface CompilerOutputMessage {
  type: 'STDOUT' | 'STDERR' | 'DIAGNOSTICS' | 'STATUS' | 'FINISHED' | 'WAITING_FOR_INPUT';
  text?: string;
  diagnostics?: CompilerDiagnostic[];
  state?: ExecutionState;
  exitCode?: number;
  executionTimeMs?: number;
}

export interface CompilerInputMessage {
  type: 'COMPILE_AND_RUN' | 'STDIN' | 'TERMINATE';
  files?: VFile[];
  entryFileId?: string;
  input?: string;
}

export interface CppTemplate {
  id: string;
  name: string;
  description: string;
  language: 'c' | 'cpp';
  category: 'C Programs' | 'C++ Interactive' | 'Data Structures' | 'OOP' | 'Multi-File';
  files: { name: string; content: string; isMain?: boolean; isHeader?: boolean }[];
}
