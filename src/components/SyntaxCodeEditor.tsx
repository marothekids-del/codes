import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Pencil, RotateCcw, Eye } from 'lucide-react';
import { ProgrammingLanguage } from '../types/code';
import { tokenizeCodeLine, TOKEN_CLASSES } from '../utils/syntaxHighlight';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { getLanguageMeta } from '../data/catalogMeta';

interface SyntaxCodeEditorProps {
  code: string;
  language: ProgrammingLanguage;
  filenameSlug: string;
  editable?: boolean;
  onChange?: (nextCode: string) => void;
  onReset?: () => void;
  isDirty?: boolean;
  maxHeightClass?: string;
}

export const SyntaxCodeEditor: React.FC<SyntaxCodeEditorProps> = ({
  code,
  language,
  filenameSlug,
  editable = true,
  onChange,
  onReset,
  isDirty = false,
  maxHeightClass = 'max-h-[460px]',
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => code.split('\n'), [code]);
  const langMeta = useMemo(() => getLanguageMeta(language), [language]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    downloadTextFile(`${filenameSlug}.${langMeta.extension}`, code);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = code.slice(0, start) + '  ' + code.slice(end);
      onChange?.(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0e0e11]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#16161b] px-4 py-2.5">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className={`font-mono font-medium ${langMeta.accentClass}`}>
            {filenameSlug}.{langMeta.extension}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{lines.length} lines</span>
          {isDirty && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#0acf83]">Modified</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {editable && onChange && (
            <button
              type="button"
              onClick={() => setIsEditing((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isEditing
                  ? 'border-[#0d99ff]/60 bg-[#0d99ff]/15 text-sky-200'
                  : 'border-white/10 bg-[#1e1e25] text-slate-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {isEditing ? <Eye className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
              <span>{isEditing ? 'Highlight View' : 'Edit Code'}</span>
            </button>
          )}

          {isDirty && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1e1e25] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1e1e25] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0d99ff] px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      {isEditing && onChange ? (
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          aria-label="Editable code editor"
          className={`code-input block min-h-[320px] w-full resize-y bg-[#0b0b0e] p-4 font-mono text-[13px] leading-6 text-slate-100 focus:outline-none ${maxHeightClass}`}
        />
      ) : (
        <div className={`overflow-auto bg-[#0b0b0e] p-4 font-mono text-[13px] leading-6 ${maxHeightClass}`}>
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, index) => {
                const tokens = tokenizeCodeLine(line, language);
                return (
                  <tr key={index} className="hover:bg-white/[0.03]">
                    <td className="w-10 select-none pr-4 text-right text-xs text-slate-600 tabular-nums align-top">
                      {index + 1}
                    </td>
                    <td className="whitespace-pre text-slate-200">
                      {tokens.length > 0 ? (
                        tokens.map((tok, tIdx) => (
                          <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                            {tok.text}
                          </span>
                        ))
                      ) : (
                        <span>&nbsp;</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
