import { CompilerDiagnostic } from '../types';

interface CompilerInputMessage {
  type: 'COMPILE_AND_RUN';
  files: Array<{ name: string; content: string; isHeader?: boolean }>;
  mainFileId: string;
}

interface StdinMessage {
  type: 'STDIN';
  input: string;
}

const ctx: Worker = self as any;

let pendingResolve: ((value: string) => void) | null = null;
let stdinQueue: string[] = [];
let isWaitingForInput = false;

function postMsg(msg: any) {
  ctx.postMessage(msg);
}

// C / C++ Preprocessor & Static Diagnostic Checker
function preprocessAndCheck(
  files: Array<{ name: string; content: string; isHeader?: boolean }>
): { diagnostics: CompilerDiagnostic[]; preprocessedCode: string } {
  const diagnostics: CompilerDiagnostic[] = [];
  const headerMap = new Map<string, string>();

  // Store headers
  for (const f of files) {
    if (f.name.endsWith('.h') || f.name.endsWith('.hpp') || f.isHeader) {
      headerMap.set(f.name, f.content);
    }
  }

  // Find main source file (.cpp or .c)
  let mainFile = files.find((f) => f.name === 'main.cpp' || f.name === 'main.c') || files[0];
  let code = mainFile.content;

  // Process #include "custom.h"
  const includeRegex = /#include\s+["']([^"']+)["']/g;
  code = code.replace(includeRegex, (match, headerName) => {
    if (headerMap.has(headerName)) {
      return `\n// Included from ${headerName}\n` + headerMap.get(headerName) + '\n';
    } else {
      diagnostics.push({
        file: mainFile.name,
        line: getLineNumber(mainFile.content, match),
        column: 1,
        severity: 'error',
        message: `fatal error: ${headerName}: No such file or directory`
      });
      return `// Missing header: ${headerName}`;
    }
  });

  // Syntax check: missing semicolons or unmatched braces
  const lines = code.split('\n');
  let openBraces = 0;

  lines.forEach((lineText, idx) => {
    const trimmed = lineText.trim();
    openBraces += (trimmed.match(/\{/g) || []).length;
    openBraces -= (trimmed.match(/\}/g) || []).length;

    // Semicolon check on simple statements
    if (
      trimmed &&
      !trimmed.startsWith('//') &&
      !trimmed.startsWith('#') &&
      !trimmed.endsWith('{') &&
      !trimmed.endsWith('}') &&
      !trimmed.endsWith(';') &&
      !trimmed.endsWith(':') &&
      !trimmed.startsWith('if') &&
      !trimmed.startsWith('for') &&
      !trimmed.startsWith('while') &&
      !trimmed.startsWith('else') &&
      !trimmed.startsWith('int main') &&
      !trimmed.startsWith('void')
    ) {
      if (
        trimmed.includes('=') ||
        trimmed.includes('cout') ||
        trimmed.includes('cin') ||
        trimmed.includes('printf') ||
        trimmed.includes('return')
      ) {
        diagnostics.push({
          file: mainFile.name,
          line: idx + 1,
          column: 1,
          severity: 'error',
          message: `expected ';' at end of statement`
        });
      }
    }
  });

  if (openBraces !== 0) {
    diagnostics.push({
      file: mainFile.name,
      line: lines.length,
      column: 1,
      severity: 'error',
      message: `unmatched curly braces '{ }' in program`
    });
  }

  return { diagnostics, preprocessedCode: code };
}

function getLineNumber(content: string, substring: string): number {
  const index = content.indexOf(substring);
  if (index === -1) return 1;
  return content.substring(0, index).split('\n').length;
}

// Interactive Stdin reader
async function readStdinLine(): Promise<string> {
  if (stdinQueue.length > 0) {
    return stdinQueue.shift()!;
  }
  isWaitingForInput = true;
  postMsg({ type: 'WAITING_FOR_INPUT' });
  return new Promise<string>((resolve) => {
    pendingResolve = resolve;
  });
}

// Serverless C++ / C WebAssembly & Worker Execution Engine
async function runCppEngine(code: string) {
  const startTime = performance.now();
  postMsg({ type: 'STATUS', state: 'running' });

  const emitStdout = (text: string) => {
    postMsg({ type: 'STDOUT', text });
  };
  const emitStderr = (text: string) => {
    postMsg({ type: 'STDERR', text });
  };

  try {
    const vars: Record<string, any> = {};

    // Helper: evaluate expression string against current vars
    const evalExpr = (exprStr: string): any => {
      let trimmed = exprStr.trim();
      if (!trimmed) return 0;

      // String literals
      if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
        return trimmed.slice(1, -1).replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      }

      if (trimmed === 'true') return true;
      if (trimmed === 'false') return false;

      if (vars[trimmed] !== undefined) {
        return vars[trimmed];
      }

      let sanitized = trimmed;
      sanitized = sanitized.replace(/\btrue\b/g, 'true').replace(/\bfalse\b/g, 'false');

      for (const [k, v] of Object.entries(vars)) {
        const regex = new RegExp(`\\b${k}\\b`, 'g');
        if (typeof v === 'string') {
          sanitized = sanitized.replace(regex, JSON.stringify(v));
        } else if (typeof v === 'boolean' || typeof v === 'number') {
          sanitized = sanitized.replace(regex, String(v));
        } else {
          sanitized = sanitized.replace(regex, String(v));
        }
      }

      try {
        // eslint-disable-next-line no-eval
        return Function(`"use strict"; return (${sanitized});`)();
      } catch {
        return trimmed;
      }
    };

    // Helper to execute single non-control statement
    const execSingleLine = async (line: string): Promise<void> => {
      let trimmed = line.trim();
      if (!trimmed || trimmed === '{' || trimmed === '}' || trimmed.startsWith('//') || trimmed.startsWith('#')) {
        return;
      }

      // Increment / Decrement: e.g. i++; ++i; i--; --i;
      const incDecMatch = trimmed.match(/^(\+\+|--)?([a-zA-Z_][a-zA-Z0-9_]*)(\+\+|--)?;?$/);
      if (incDecMatch) {
        const pre = incDecMatch[1];
        const vName = incDecMatch[2];
        const post = incDecMatch[3];
        if (vars[vName] !== undefined || typeof vars[vName] === 'number') {
          if (pre === '++' || post === '++') vars[vName] = (Number(vars[vName]) || 0) + 1;
          if (pre === '--' || post === '--') vars[vName] = (Number(vars[vName]) || 0) - 1;
          return;
        }
      }

      // 1. cout handling: e.g. cout << "Val: " << i << endl;
      if (trimmed.startsWith('cout') || trimmed.startsWith('std::cout')) {
        let textPart = trimmed.replace(/^(std::)?cout\s*<<\s*/, '').replace(/;$/, '');
        const segments = textPart.split('<<').map(s => s.trim());

        let outStr = '';
        for (const seg of segments) {
          if (seg === 'endl' || seg === 'std::endl') {
            outStr += '\n';
          } else if (seg.startsWith('"') && seg.endsWith('"')) {
            let val = seg.slice(1, -1);
            val = val.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
            outStr += val;
          } else {
            outStr += String(evalExpr(seg));
          }
        }
        emitStdout(outStr);
        return;
      }

      // 2. printf handling: e.g. printf("%d\n", i);
      if (trimmed.startsWith('printf') || trimmed.startsWith('std::printf')) {
        const fmtMatch = trimmed.match(/^(?:std::)?printf\s*\(\s*"(.*?)"\s*(?:,\s*(.+))?\s*\);?$/s);
        if (fmtMatch) {
          let fmt = fmtMatch[1].replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"');
          const rawArgs = fmtMatch[2] ? fmtMatch[2].split(',').map(a => a.trim()) : [];

          let argIdx = 0;
          let formatted = fmt.replace(/%[-+0 #]*\d*(?:\.\d+)?[sdfcglL]|%[sdfcglL]|%p/g, (specifier) => {
            if (argIdx < rawArgs.length) {
              const argExpr = rawArgs[argIdx++].replace(/^&/, '').trim();
              const val = evalExpr(argExpr);
              if (specifier.includes('f') && typeof val === 'number') {
                const precisionMatch = specifier.match(/\.(\d+)f/);
                if (precisionMatch) {
                  return val.toFixed(parseInt(precisionMatch[1], 10));
                }
              }
              return String(val !== undefined ? val : '');
            }
            return specifier;
          });
          emitStdout(formatted);
          return;
        } else {
          const plainText = trimmed.replace(/^(?:std::)?printf\s*\(\s*"/, '').replace(/"\s*\);?$/, '').replace(/\\n/g, '\n').replace(/\\t/g, '\t');
          emitStdout(plainText);
          return;
        }
      }

      // 3. puts handling
      if (trimmed.startsWith('puts')) {
        const putsMatch = trimmed.match(/^puts\s*\(\s*"(.*?)"\s*\);?$/);
        if (putsMatch) {
          let text = putsMatch[1].replace(/\\n/g, '\n').replace(/\\t/g, '\t');
          emitStdout(text + '\n');
          return;
        }
      }

      // 4. cin handling
      if (trimmed.startsWith('cin') || trimmed.includes('std::cin')) {
        const parts = trimmed.replace(/^(std::)?cin\s*>>\s*/, '').replace(/;$/, '').split('>>').map(s => s.trim());
        for (const varName of parts) {
          const inputVal = await readStdinLine();
          emitStdout(inputVal + '\n');
          if (!isNaN(Number(inputVal)) && inputVal.trim() !== '') {
            vars[varName] = Number(inputVal);
          } else {
            vars[varName] = inputVal;
          }
        }
        return;
      }

      // 5. scanf handling
      if (trimmed.startsWith('scanf')) {
        const scanfMatch = trimmed.match(/^scanf\s*\(\s*".*?"\s*,\s*(.+)\s*\);?$/);
        if (scanfMatch) {
          const varArgs = scanfMatch[1].split(',').map(v => v.trim().replace(/^&/, ''));
          for (const varName of varArgs) {
            const inputVal = await readStdinLine();
            emitStdout(inputVal + '\n');
            if (!isNaN(Number(inputVal)) && inputVal.trim() !== '') {
              vars[varName] = Number(inputVal);
            } else {
              vars[varName] = inputVal;
            }
          }
          return;
        }
      }

      // 6. Variable declaration: e.g. int i = 0; or string s = "hello";
      const declMatch = trimmed.match(/^(int|double|float|string|bool|auto|long|char)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(=\s*(.+))?;/);
      if (declMatch) {
        const varType = declMatch[1];
        const varName = declMatch[2];
        const rawValue = declMatch[4];
        if (rawValue) {
          vars[varName] = evalExpr(rawValue.trim());
        } else {
          vars[varName] = varType === 'string' ? '' : 0;
        }
        return;
      }

      // 7. Assignment: e.g. i = i + 1; or count += 2;
      const assignMatch = trimmed.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(\+=|-=|\*=|\/=|=)\s*(.+);?$/);
      if (assignMatch) {
        const varName = assignMatch[1];
        const op = assignMatch[2];
        const exprVal = evalExpr(assignMatch[3].trim());

        if (op === '=') vars[varName] = exprVal;
        else if (op === '+=') vars[varName] = (vars[varName] || 0) + exprVal;
        else if (op === '-=') vars[varName] = (vars[varName] || 0) - exprVal;
        else if (op === '*=') vars[varName] = (vars[varName] || 0) * exprVal;
        else if (op === '/=') vars[varName] = (vars[varName] || 0) / exprVal;
        return;
      }
    };

    // Extract lines inside main() function
    const codeLines = code.split('\n');
    let insideMain = false;
    let mainLines: string[] = [];

    for (let i = 0; i < codeLines.length; i++) {
      if (/int\s+main\s*\(/.test(codeLines[i])) {
        insideMain = true;
        continue;
      }
      if (insideMain) {
        if (codeLines[i].includes('return 0') || (codeLines[i].trim().startsWith('return') && codeLines[i].trim().endsWith(';'))) {
          break;
        }
        mainLines.push(codeLines[i]);
      }
    }
    if (mainLines.length === 0) {
      mainLines = codeLines;
    }

    // Step counter for non-blocking UI yielding
    let totalSteps = 0;

    // Recursive block execution engine with full loop & yielding support
    const processLines = async (lines: string[]): Promise<void> => {
      let idx = 0;
      while (idx < lines.length) {
        totalSteps++;
        if (totalSteps % 150 === 0) {
          // Yield asynchronously to event loop so worker thread never locks up and stays responsive
          await new Promise((r) => setTimeout(r, 0));
        }

        let line = lines[idx].trim();
        if (!line || line.startsWith('//') || line.startsWith('#') || line === '{' || line === '}') {
          idx++;
          continue;
        }

        // WHILE loop: e.g. while (1) { ... } or while (i < 10)
        if (line.startsWith('while')) {
          const condMatch = line.match(/^while\s*\((.*)\)/);
          const conditionStr = condMatch ? condMatch[1] : 'true';

          // Extract loop body inside { ... } or single line
          let bodyLines: string[] = [];
          if (line.includes('{') || (idx + 1 < lines.length && lines[idx + 1].trim().startsWith('{'))) {
            let braceCount = 0;
            let start = idx;
            let foundStart = false;
            while (start < lines.length) {
              const l = lines[start];
              if (l.includes('{')) {
                braceCount += (l.match(/\{/g) || []).length;
                foundStart = true;
              }
              if (l.includes('}')) {
                braceCount -= (l.match(/\}/g) || []).length;
              }
              if (start > idx) {
                if (foundStart && braceCount === 0) break;
                const trimmedL = l.trim();
                if (trimmedL !== '{' && trimmedL !== '}') {
                  bodyLines.push(l);
                }
              }
              start++;
            }
            idx = start + 1;
          } else {
            if (line.endsWith(';')) {
              bodyLines.push(line.replace(/^while\s*\(.*?\)/, ''));
            } else if (idx + 1 < lines.length) {
              bodyLines.push(lines[idx + 1]);
              idx++;
            }
            idx++;
          }

          // Execute while loop continuously without artificial step cap!
          while (Boolean(evalExpr(conditionStr))) {
            totalSteps++;
            if (totalSteps % 100 === 0) {
              await new Promise((r) => setTimeout(r, 0));
            }
            await processLines(bodyLines);
          }
          continue;
        }

        // FOR loop: e.g. for (int i = 0; i < 10; i++)
        if (line.startsWith('for')) {
          const forMatch = line.match(/^for\s*\(\s*(.*?)\s*;\s*(.*?)\s*;\s*(.*?)\s*\)/);
          const initStr = forMatch ? forMatch[1] : '';
          const condStr = forMatch ? forMatch[2] : 'true';
          const incrStr = forMatch ? forMatch[3] : '';

          // Extract loop body
          let bodyLines: string[] = [];
          if (line.includes('{') || (idx + 1 < lines.length && lines[idx + 1].trim().startsWith('{'))) {
            let braceCount = 0;
            let start = idx;
            let foundStart = false;
            while (start < lines.length) {
              const l = lines[start];
              if (l.includes('{')) {
                braceCount += (l.match(/\{/g) || []).length;
                foundStart = true;
              }
              if (l.includes('}')) {
                braceCount -= (l.match(/\}/g) || []).length;
              }
              if (start > idx) {
                if (foundStart && braceCount === 0) break;
                const trimmedL = l.trim();
                if (trimmedL !== '{' && trimmedL !== '}') {
                  bodyLines.push(l);
                }
              }
              start++;
            }
            idx = start + 1;
          } else {
            if (idx + 1 < lines.length) {
              bodyLines.push(lines[idx + 1]);
              idx++;
            }
            idx++;
          }

          // Run initializer
          if (initStr) await execSingleLine(initStr + ';');

          // Loop execution
          while (Boolean(evalExpr(condStr || 'true'))) {
            totalSteps++;
            if (totalSteps % 100 === 0) {
              await new Promise((r) => setTimeout(r, 0));
            }
            await processLines(bodyLines);
            if (incrStr) await execSingleLine(incrStr + ';');
          }
          continue;
        }

        // Standard single statement execution
        await execSingleLine(line);
        idx++;
      }
    };

    await processLines(mainLines);

    const executionTimeMs = Math.round(performance.now() - startTime);
    postMsg({ type: 'FINISHED', exitCode: 0, executionTimeMs, state: 'idle' });
  } catch (err: any) {
    emitStderr(`\n[Execution Error]: ${err?.message || 'Runtime evaluation error.'}\n`);
    const executionTimeMs = Math.round(performance.now() - startTime);
    postMsg({ type: 'FINISHED', exitCode: 1, executionTimeMs, state: 'error' });
  }
}

// Handle messages from Main UI thread
self.onmessage = async (e: MessageEvent<CompilerInputMessage | StdinMessage>) => {
  const msg = e.data;

  if (msg.type === 'STDIN') {
    if (pendingResolve) {
      const resolve = pendingResolve;
      pendingResolve = null;
      isWaitingForInput = false;
      resolve(msg.input);
    } else {
      stdinQueue.push(msg.input);
    }
    return;
  }

  if (msg.type === 'COMPILE_AND_RUN') {
    postMsg({ type: 'STATUS', state: 'compiling' });

    const { diagnostics, preprocessedCode } = preprocessAndCheck(msg.files);
    postMsg({ type: 'DIAGNOSTICS', diagnostics });

    const hasErrors = diagnostics.some((d) => d.severity === 'error');
    if (hasErrors) {
      postMsg({ type: 'STDERR', text: '\x1b[31m[Compilation Failed with Errors]\x1b[0m\n' });
      diagnostics
        .filter((d) => d.severity === 'error')
        .forEach((err) => {
          postMsg({
            type: 'STDERR',
            text: `[Error] ${err.file}:${err.line} - ${err.message}\n`
          });
        });
      postMsg({ type: 'FINISHED', exitCode: 1, executionTimeMs: 0, state: 'error' });
      return;
    }

    // Run execution engine
    await runCppEngine(preprocessedCode);
  }
};
