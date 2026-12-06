import { X, Copy, Check, BookOpen, ChevronRight } from 'lucide-react';
import { useFormulaPanel } from '../hooks/useFormulaPanel';
import { useState } from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';

const FormulaItem = ({ formula }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(formula.latex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="mb-4 last:mb-0">
      {/* Formula Label */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
          {formula.label}
        </span>
        <button
          onClick={copyToClipboard}
          className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] transition-colors group"
          title="Copiar LaTeX"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-green-500" />
          ) : (
            <Copy className="w-3.5 h-3.5 text-[var(--text-tertiary)] group-hover:text-[var(--color-gold)]" />
          )}
        </button>
      </div>

      {/* Rendered Formula */}
      <div className="p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-light)] overflow-x-auto">
        <div className="text-[var(--text-primary)] text-center">
          <BlockMath math={formula.latex} />
        </div>
      </div>

      {/* Values if present */}
      {formula.values && (
        <div className="mt-2 p-2 rounded-md bg-[var(--bg-input)] border border-[var(--border-light)]">
          <div className="text-xs text-[var(--text-tertiary)] mb-1">Com valores:</div>
          <div className="text-[var(--text-primary)] text-center text-sm">
            <BlockMath math={formula.values} />
          </div>
        </div>
      )}

      {/* Result if present */}
      {formula.result !== undefined && (
        <div className="mt-2 flex items-center justify-between px-3 py-2 rounded-md bg-[var(--color-purple)]/10 border border-[var(--color-purple)]/20">
          <span className="text-xs text-[var(--text-secondary)]">Resultado:</span>
          <span className="font-mono font-semibold text-[var(--color-purple)]">
            {typeof formula.result === 'number' ? formula.result.toFixed(6) : formula.result}
          </span>
        </div>
      )}

      {/* LaTeX source */}
      <details className="mt-2">
        <summary className="text-xs text-[var(--text-tertiary)] cursor-pointer hover:text-[var(--text-secondary)] transition-colors">
          Ver código LaTeX
        </summary>
        <pre className="mt-1 p-2 rounded-md bg-[var(--bg-input)] border border-[var(--border-light)] text-xs font-mono text-[var(--text-secondary)] overflow-x-auto">
          {formula.latex}
        </pre>
      </details>
    </div>
  );
};

const FormulaPanel = () => {
  const { isOpen, closePanel, formulas, title } = useFormulaPanel();

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closePanel}
      />

      {/* Panel */}
      <aside
        className={`fixed top-0 right-0 h-full w-96 bg-[var(--bg-card)] border-l border-[var(--border-light)] 
                    shadow-2xl z-50 transform transition-transform duration-300 ease-out
                    ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-light)] bg-[var(--bg-secondary)]">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-[var(--color-purple)]/10">
              <BookOpen className="w-4 h-4 text-[var(--color-purple)]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Fórmulas Matemáticas
              </h3>
              {title && (
                <p className="text-xs text-[var(--text-tertiary)]">{title}</p>
              )}
            </div>
          </div>
          <button
            onClick={closePanel}
            className="p-1.5 rounded-md hover:bg-[var(--bg-hover)] transition-colors"
          >
            <X className="w-4 h-4 text-[var(--text-secondary)]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto h-[calc(100%-60px)] custom-scrollbar">
          {formulas.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <BookOpen className="w-12 h-12 text-[var(--text-tertiary)] mb-3" />
              <p className="text-sm text-[var(--text-tertiary)]">
                Nenhuma fórmula para exibir
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">
                Execute uma análise para ver as fórmulas utilizadas
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {formulas.map((formula, index) => (
                <FormulaItem key={index} formula={formula} />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 px-4 py-3 border-t border-[var(--border-light)] bg-[var(--bg-secondary)]">
          <p className="text-xs text-[var(--text-tertiary)] text-center">
            Renderizado com KaTeX • Clique para copiar o código LaTeX
          </p>
        </div>
      </aside>
    </>
  );
};

export default FormulaPanel;
