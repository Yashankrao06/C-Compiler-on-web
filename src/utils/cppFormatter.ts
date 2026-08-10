/**
 * Lightweight C / C++ Code Formatter
 * Handles brace indentation, operator spacing, semicolon formatting, and clean line breaks.
 */

export function formatCppCode(code: string, tabSize: number = 4): string {
  const lines = code.split(/\r?\n/);
  const indentStr = ' '.repeat(tabSize);
  let indentLevel = 0;
  const formattedLines: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();

    if (!line) {
      formattedLines.push('');
      continue;
    }

    // Don't format preprocessor directives
    if (line.startsWith('#')) {
      formattedLines.push(line);
      continue;
    }

    // Don't format single-line comments at start of line unless adjusting indent
    if (line.startsWith('//')) {
      formattedLines.push(indentStr.repeat(indentLevel) + line);
      continue;
    }

    // Decrement indent for closing brace at start of line
    if (line.startsWith('}')) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    // Format operators and spacing cleanly if line isn't inside quotes or comments
    let processedLine = line;

    // Clean up spaces around binary operators (e.g. =, +, -, *, /, ==, !=, <<, >>)
    // Avoid breaking include statements or preprocessor
    processedLine = processedLine
      .replace(/\s*<<\s*/g, ' << ')
      .replace(/\s*>>\s*/g, ' >> ')
      .replace(/\s*==\s*/g, ' == ')
      .replace(/\s*!=\s*/g, ' != ')
      .replace(/\s*<=\s*/g, ' <= ')
      .replace(/\s*>=\s*/g, ' >= ')
      .replace(/\s*&&s*/g, ' && ')
      .replace(/\s*\|\|\s*/g, ' || ')
      .replace(/([^<>=!+*/%&\-|\s])\s*=\s*([^=])/g, '$1 = $2')
      .replace(/;\s*/g, '; ')
      .trim();

    // Clean up double spaces
    processedLine = processedLine.replace(/[ \t]{2,}/g, ' ');

    // Re-apply correct indentation
    formattedLines.push(indentStr.repeat(indentLevel) + processedLine);

    // Count opening and closing braces to calculate next line's indent level
    const openBraces = (line.match(/\{/g) || []).length;
    const closeBraces = (line.match(/\}/g) || []).length;

    // If closing brace wasn't at the very start of line, subtract its effect
    if (!line.startsWith('}')) {
      indentLevel = Math.max(0, indentLevel + openBraces - closeBraces);
    } else {
      indentLevel = Math.max(0, indentLevel + openBraces);
    }
  }

  return formattedLines.join('\n');
}
