// Colours one code sample at build time: JSON answers, or a shell command with JSON inside it.
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function highlight(code) {
  if (/^[[{]/.test(code)) {
    return escape(code).replace(/("(?:[^"\\\n]|\\.)*")(\s*:)?|\b(true|false|null|-?\d+(?:\.\d+)?)\b/g, (match, text, colon) => {
      if (text === undefined) return `<span class="code-number">${match}</span>`;
      if (colon === undefined) return `<span class="code-string">${text}</span>`;
      return `<span class="code-key">${text}</span>${colon}`;
    });
  }
  return escape(code).replace(/(^#.*$)|("(?:[^"\\\n]|\\.)*")(\s*:)?|^(curl|export)\b/gm, (match, comment, text, colon, word) => {
    if (word !== undefined) return `<span class="code-word">${word}</span>`;
    if (comment !== undefined) return `<span class="code-comment">${comment}</span>`;
    if (colon === undefined) return `<span class="code-string">${text}</span>`;
    return `<span class="code-key">${text}</span>${colon}`;
  });
}
