import React, { useRef, useEffect } from 'react';
import Editor, { Monaco } from '@monaco-editor/react';
import { CompilerDiagnostic } from '../types';
import { ThemeConfig } from '../theme/themeConfig';

interface MonacoEditorWrapperProps {
  content: string;
  onChange: (value: string) => void;
  fileName: string;
  diagnostics: CompilerDiagnostic[];
  themeConfig: ThemeConfig;
  fontSize?: number;
  tabSize?: number;
  wordWrap?: 'on' | 'off';
}

export const MonacoEditorWrapper: React.FC<MonacoEditorWrapperProps> = ({
  content,
  onChange,
  fileName,
  diagnostics,
  themeConfig,
  fontSize = 14,
  tabSize = 4,
  wordWrap = 'on',
}) => {
  const monacoRef = useRef<Monaco | null>(null);
  const editorRef = useRef<any>(null);

  const defineMonacoThemes = (monaco: Monaco) => {
    // 1. Slate Dark (emerald-obsidian)
    monaco.editor.defineTheme('slate', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', background: '0d0e12' },
        { token: 'keyword', foreground: '10b981', fontStyle: 'bold' },
        { token: 'string', foreground: 'f59e0b' },
        { token: 'number', foreground: '34d399' },
        { token: 'type', foreground: '2dd4bf' },
        { token: 'comment', foreground: '52525b', fontStyle: 'italic' },
        { token: 'preprocessor', foreground: '14b8a6' },
        { token: 'delimiter', foreground: 'a1a1aa' },
        { token: 'identifier', foreground: 'e4e4e7' }
      ],
      colors: {
        'editor.background': '#0d0e12',
        'editor.foreground': '#e4e4e7',
        'editorCursor.foreground': '#10b981',
        'editor.lineHighlightBackground': '#18181b',
        'editorLineNumber.foreground': '#3f3f46',
        'editorLineNumber.activeForeground': '#10b981',
      }
    });

    // 2. Pitch Black OLED
    monaco.editor.defineTheme('black', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', background: '000000' },
        { token: 'keyword', foreground: '22c55e', fontStyle: 'bold' },
        { token: 'string', foreground: 'eab308' },
        { token: 'number', foreground: '4ade80' },
        { token: 'type', foreground: '38bdf8' },
        { token: 'comment', foreground: '71717a', fontStyle: 'italic' },
        { token: 'preprocessor', foreground: '2dd4bf' },
        { token: 'delimiter', foreground: 'd4d4d8' },
        { token: 'identifier', foreground: 'ffffff' }
      ],
      colors: {
        'editor.background': '#000000',
        'editor.foreground': '#ffffff',
        'editorCursor.foreground': '#22c55e',
        'editor.lineHighlightBackground': '#121212',
        'editorLineNumber.foreground': '#52525b',
        'editorLineNumber.activeForeground': '#22c55e',
      }
    });

    // 3. Warm Amber Cyberpunk
    monaco.editor.defineTheme('amber', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', background: '120e0a' },
        { token: 'keyword', foreground: 'f59e0b', fontStyle: 'bold' },
        { token: 'string', foreground: 'fbbf24' },
        { token: 'number', foreground: 'fcd34d' },
        { token: 'type', foreground: 'fb923c' },
        { token: 'comment', foreground: '78350f', fontStyle: 'italic' },
        { token: 'preprocessor', foreground: 'd97706' },
        { token: 'delimiter', foreground: 'd97706' },
        { token: 'identifier', foreground: 'fef3c7' }
      ],
      colors: {
        'editor.background': '#120e0a',
        'editor.foreground': '#fef3c7',
        'editorCursor.foreground': '#f59e0b',
        'editor.lineHighlightBackground': '#1c1610',
        'editorLineNumber.foreground': '#92400e',
        'editorLineNumber.activeForeground': '#f59e0b',
      }
    });

    // 4. Cobalt Sapphire Blue
    monaco.editor.defineTheme('blue', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', background: '0a0f1d' },
        { token: 'keyword', foreground: '3b82f6', fontStyle: 'bold' },
        { token: 'string', foreground: '38bdf8' },
        { token: 'number', foreground: '60a5fa' },
        { token: 'type', foreground: '818cf8' },
        { token: 'comment', foreground: '475569', fontStyle: 'italic' },
        { token: 'preprocessor', foreground: '2563eb' },
        { token: 'delimiter', foreground: '94a3b8' },
        { token: 'identifier', foreground: 'f0f9ff' }
      ],
      colors: {
        'editor.background': '#0a0f1d',
        'editor.foreground': '#f0f9ff',
        'editorCursor.foreground': '#3b82f6',
        'editor.lineHighlightBackground': '#111827',
        'editorLineNumber.foreground': '#334155',
        'editorLineNumber.activeForeground': '#3b82f6',
      }
    });

    // 5. Crimson Ruby Red
    monaco.editor.defineTheme('red', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', background: '140a0c' },
        { token: 'keyword', foreground: 'ef4444', fontStyle: 'bold' },
        { token: 'string', foreground: 'fca5a5' },
        { token: 'number', foreground: 'f87171' },
        { token: 'type', foreground: 'fb7185' },
        { token: 'comment', foreground: '572227', fontStyle: 'italic' },
        { token: 'preprocessor', foreground: 'dc2626' },
        { token: 'delimiter', foreground: 'fca5a5' },
        { token: 'identifier', foreground: 'fef2f2' }
      ],
      colors: {
        'editor.background': '#140a0c',
        'editor.foreground': '#fef2f2',
        'editorCursor.foreground': '#ef4444',
        'editor.lineHighlightBackground': '#1f1013',
        'editorLineNumber.foreground': '#7f1d1d',
        'editorLineNumber.activeForeground': '#ef4444',
      }
    });

    // 6. Custom dynamic theme
    monaco.editor.defineTheme('custom', {
      base: themeConfig.monacoBase,
      inherit: true,
      rules: [
        { token: 'keyword', foreground: themeConfig.accentColor.replace('#', ''), fontStyle: 'bold' },
        { token: 'string', foreground: 'f59e0b' },
        { token: 'comment', foreground: '71717a', fontStyle: 'italic' },
      ],
      colors: {
        'editor.background': themeConfig.bgApp,
        'editor.foreground': themeConfig.textPrimary,
        'editorCursor.foreground': themeConfig.accentColor,
        'editor.lineHighlightBackground': themeConfig.bgPanel,
        'editorLineNumber.foreground': themeConfig.textSecondary,
        'editorLineNumber.activeForeground': themeConfig.accentColor,
      }
    });
  };

  const handleBeforeMount = (monaco: Monaco) => {
    monacoRef.current = monaco;
    defineMonacoThemes(monaco);
  };

  const handleEditorMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
  };

  useEffect(() => {
    if (monacoRef.current) {
      defineMonacoThemes(monacoRef.current);
      if (themeConfig.id === 'light') {
        monacoRef.current.editor.setTheme('vs');
      } else if (['slate', 'black', 'amber', 'blue', 'red', 'custom'].includes(themeConfig.id)) {
        monacoRef.current.editor.setTheme(themeConfig.id);
      } else {
        monacoRef.current.editor.setTheme('slate');
      }
    }
  }, [themeConfig]);

  // Update error markers in editor when diagnostics change
  useEffect(() => {
    if (!monacoRef.current || !editorRef.current) return;
    const monaco = monacoRef.current;
    const model = editorRef.current.getModel();
    if (!model) return;

    const fileDiags = diagnostics.filter((d) => d.file === fileName || fileName.endsWith(d.file));

    const markers = fileDiags.map((d) => ({
      startLineNumber: d.line,
      startColumn: d.column || 1,
      endLineNumber: d.line,
      endColumn: d.column ? d.column + 10 : 100,
      message: d.message,
      severity:
        d.severity === 'error'
          ? monaco.MarkerSeverity.Error
          : d.severity === 'warning'
          ? monaco.MarkerSeverity.Warning
          : monaco.MarkerSeverity.Info
    }));

    monaco.editor.setModelMarkers(model, 'c-cpp-compiler', markers);
  }, [diagnostics, fileName]);

  const editorLanguage = fileName.endsWith('.c') ? 'c' : 'cpp';
  const monacoThemeName = themeConfig.id === 'light' ? 'vs' : themeConfig.id;

  return (
    <div className="w-full h-full relative overflow-hidden" style={{ backgroundColor: themeConfig.bgApp }}>
      <Editor
        height="100%"
        defaultLanguage="cpp"
        language={editorLanguage}
        value={content}
        onChange={(val) => onChange(val || '')}
        beforeMount={handleBeforeMount}
        onMount={handleEditorMount}
        theme={monacoThemeName}
        options={{
          fontSize: fontSize,
          fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, monospace",
          lineHeight: Math.round(fontSize * 1.55),
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: tabSize,
          wordWrap: wordWrap,
          insertSpaces: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          bracketPairColorization: { enabled: true },
          autoClosingBrackets: 'always',
          autoClosingQuotes: 'always',
          formatOnType: true,
          padding: { top: 12, bottom: 12 }
        }}
      />
    </div>
  );
};
