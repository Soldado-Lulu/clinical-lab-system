import { useEffect, useRef } from 'react';

interface Props {
  value: string;
  onChange: (htmlOrText: string) => void;
  className?: string;
  minHeight?: string;
  placeholder?: string;
  name?: string;
}

const HAS_HTML_TAG = /<(span|font|b|strong|div|br|p)\b/i;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r?\n/g, '<br>');
}

function toDisplayHtml(val: string): string {
  if (!val) return '';
  return HAS_HTML_TAG.test(val) ? val : escapeHtml(val);
}

/**
 * Editor ligero con contentEditable que permite cambiar color, tamaño de letra
 * y negrita SOLO al texto seleccionado (compatible con texto plano migrado de C#).
 */
export function RichExamBox({
  value,
  onChange,
  className = '',
  minHeight = '130px',
  placeholder,
  name,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const lastEmittedRef = useRef<string>(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Solo actualizar DOM si el valor cambió desde afuera (ej. cambio de paciente o examen)
    if (value !== lastEmittedRef.current || (el.innerHTML === '' && value !== '')) {
      el.innerHTML = toDisplayHtml(value);
      lastEmittedRef.current = value;
    }
  }, [value]);

  const emitChange = () => {
    const el = ref.current;
    if (!el) return;
    const html = el.innerHTML;
    lastEmittedRef.current = html;
    onChange(html);
  };

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      data-rich-exam="true"
      data-name={name || ''}
      data-placeholder={placeholder || ''}
      onInput={emitChange}
      onBlur={emitChange}
      style={{ minHeight }}
      className={`exam-textarea rich-exam-box whitespace-pre-wrap break-words leading-snug ${className}`}
    />
  );
}
