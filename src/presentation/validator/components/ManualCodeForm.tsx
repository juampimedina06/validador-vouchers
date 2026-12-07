import { Keyboard, Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';

interface ManualCodeFormProps {
  disabled: boolean;
  onSubmitCode: (code: string) => void;
}

export function ManualCodeForm({ disabled, onSubmitCode }: ManualCodeFormProps) {
  const [code, setCode] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = code.trim();
    if (cleaned.length < 3 || disabled) return;
    onSubmitCode(cleaned);
    setCode('');
  };

  return (
    <section className="tb-mineral-surface rounded-2xl p-4">
      <div className="mb-3 flex items-center gap-2">
        <Keyboard className="h-4 w-4 text-champagne-gold" />
        <h2 className="font-display text-sm font-bold text-platinum">Ingreso manual de codigo</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="Ej: TB-8K4M2P"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          disabled={disabled}
          className="w-full rounded-xl border border-charcoal bg-mineral-field px-4 py-3.5 text-center font-mono text-base font-bold tracking-[0.18em] text-platinum placeholder:font-sans placeholder:text-xs placeholder:font-normal placeholder:tracking-normal placeholder:text-ash-muted focus:border-champagne-gold focus:outline-none focus:ring-1 focus:ring-champagne-gold/40 disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={disabled || code.trim().length < 3}
          className="tb-btn-electrum flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Search className="h-4 w-4" />
          <span>Validar codigo</span>
        </button>
      </form>
    </section>
  );
}
