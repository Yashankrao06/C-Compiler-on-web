import { VFile, CompilerDiagnostic, ExecutionState, CompilerOutputMessage } from '../types';

export interface WorkerCallbacks {
  onStdout: (text: string) => void;
  onStderr: (text: string) => void;
  onDiagnostics: (diagnostics: CompilerDiagnostic[]) => void;
  onStatusChange: (state: ExecutionState) => void;
  onFinished: (exitCode: number, executionTimeMs: number) => void;
  onWaitingForInput: () => void;
}

export class CppWorkerManager {
  private worker: Worker | null = null;
  private callbacks: WorkerCallbacks;

  constructor(callbacks: WorkerCallbacks) {
    this.callbacks = callbacks;
  }

  public startWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }

    // Spawn inline module worker using Vite compatibility pattern
    this.worker = new Worker(new URL('./compiler.worker.ts', import.meta.url), {
      type: 'module'
    });

    this.worker.onmessage = (event: MessageEvent<CompilerOutputMessage>) => {
      const msg = event.data;
      switch (msg.type) {
        case 'STDOUT':
          if (msg.text) this.callbacks.onStdout(msg.text);
          break;
        case 'STDERR':
          if (msg.text) this.callbacks.onStderr(msg.text);
          break;
        case 'DIAGNOSTICS':
          if (msg.diagnostics) this.callbacks.onDiagnostics(msg.diagnostics);
          break;
        case 'STATUS':
          if (msg.state) this.callbacks.onStatusChange(msg.state);
          break;
        case 'WAITING_FOR_INPUT':
          this.callbacks.onWaitingForInput();
          break;
        case 'FINISHED':
          if (msg.state) this.callbacks.onStatusChange(msg.state);
          this.callbacks.onFinished(msg.exitCode ?? 0, msg.executionTimeMs ?? 0);
          break;
      }
    };

    this.worker.onerror = (err) => {
      console.error('Worker runtime error:', err);
      this.callbacks.onStderr(`\n[Worker Exception]: ${err.message || 'Worker thread execution error'}\n`);
      this.callbacks.onStatusChange('error');
    };
  }

  public compileAndRun(files: VFile[], entryFileId: string) {
    if (!this.worker) {
      this.startWorker();
    }
    this.callbacks.onStatusChange('compiling');
    this.worker?.postMessage({
      type: 'COMPILE_AND_RUN',
      files,
      entryFileId
    });
  }

  public sendStdin(input: string) {
    this.worker?.postMessage({
      type: 'STDIN',
      input
    });
  }

  public terminate() {
    if (this.worker) {
      this.worker.postMessage({ type: 'TERMINATE' });
      this.worker.terminate();
      this.worker = null;
    }
    this.callbacks.onStatusChange('terminated');
    this.callbacks.onStderr('\n[Process Terminated by User]\n');
    this.callbacks.onFinished(137, 0);
  }
}
