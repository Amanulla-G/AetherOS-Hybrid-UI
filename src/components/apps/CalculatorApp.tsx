import React, { useState } from 'react';
import { Delete } from 'lucide-react';
import { MaterialPalette } from '../../types/os';

interface CalculatorAppProps {
  isDark: boolean;
  palette: MaterialPalette;
}

function safeEvaluate(expr: string): string {
  const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!/^[0-9+\-*/.() ]+$/.test(sanitized)) return 'Error';
  try {
    const fn = new Function(`"use strict"; return (${sanitized});`);
    const result = fn();
    if (typeof result !== 'number' || !Number.isFinite(result)) return 'Error';
    return String(Math.round(result * 1e8) / 1e8);
  } catch {
    return 'Error';
  }
}

export const CalculatorApp: React.FC<CalculatorAppProps> = ({ isDark, palette }) => {
  const tokens = isDark ? palette.dark : palette.light;
  const [expression, setExpression] = useState('0');
  const [history, setHistory] = useState<string>('');
  const [lastAns, setLastAns] = useState<string>('');

  const handleKey = (key: string) => {
    if (key === 'AC') {
      setExpression('0');
      setHistory('');
      return;
    }
    if (key === 'ANS' && lastAns) {
      setExpression((prev) => (prev === '0' || prev === 'Error' ? lastAns : prev + lastAns));
      return;
    }
    if (key === 'DEL') {
      setExpression((prev) => (prev.length <= 1 ? '0' : prev.slice(0, -1)));
      return;
    }
    if (key === '=') {
      const res = safeEvaluate(expression);
      setHistory(expression);
      setExpression(res);
      if (res !== 'Error') setLastAns(res);
      return;
    }
    if (key === '%') {
      const res = safeEvaluate(`(${expression})/100`);
      setExpression(res);
      return;
    }
    setExpression((prev) => {
      if (prev === '0' && !['+', '−', '×', '÷', '.'].includes(key)) {
        return key;
      }
      if (prev === 'Error') return key;
      return prev + key;
    });
  };

  const keys = [
    ['AC', 'ANS', '%', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '−'],
    ['1', '2', '3', '+'],
    ['0', '.', 'DEL', '='],
  ];

  return (
    <div
      className="h-full flex flex-col justify-between p-3.5 select-none"
      style={{ color: tokens.onSurface }}
    >
      {/* Architectural Readout Panel */}
      <div
        className="rounded-2xl p-4 flex flex-col justify-between border min-h-[116px]"
        style={{ backgroundColor: tokens.surfaceContainer, borderColor: tokens.outline }}
      >
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono uppercase" style={{ color: tokens.primary }}>
            Compute {lastAns ? `· Ans ${lastAns}` : ''}
          </span>
          {history && (
            <span className="font-mono text-xs" style={{ color: tokens.onSurfaceVariant }}>
              {history} =
            </span>
          )}
        </div>
        <p className="font-mono text-3xl font-bold tracking-tight break-all text-right pt-2">
          {expression}
        </p>
      </div>

      {/* Architectural Chamfered Pad */}
      <div className="grid grid-cols-4 gap-2 pt-3 flex-1">
        {keys.flat().map((k) => {
          const isOp = ['÷', '×', '−', '+'].includes(k);
          const isEquals = k === '=';
          const isMeta = ['AC', 'ANS', '%', 'DEL'].includes(k);

          let bg = tokens.surfaceContainer;
          let fg = tokens.onSurface;
          if (isOp) {
            bg = tokens.primaryContainer;
            fg = tokens.onPrimaryContainer;
          } else if (isMeta) {
            bg = tokens.surfaceContainerHigh;
            fg = tokens.onSurfaceVariant;
          } else if (isEquals) {
            bg = tokens.primary;
            fg = tokens.onPrimary;
          }

          return (
            <button
              key={k}
              type="button"
              onClick={() => handleKey(k)}
              className="rounded-xl font-mono text-base font-bold flex items-center justify-center transition-transform active:scale-92 border"
              style={{ backgroundColor: bg, color: fg, borderColor: tokens.outline }}
            >
              {k === 'DEL' ? <Delete className="w-4 h-4" /> : k}
            </button>
          );
        })}
      </div>
    </div>
  );
};
