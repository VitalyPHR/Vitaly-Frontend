import { useState, useRef, useEffect } from 'react';
import { Search, X, Check, Loader2 } from 'lucide-react';

import { useMedicationSearch } from '@/hooks/useMedications';
import type { Medication } from '@/types';
import {
  MedicationThumbnail,
  getMedicationImageUrl,
  resolvePharmaceuticalForm,
  sanitizeMedicationText,
} from './MedicationThumbnail';

export {
  MedicationThumbnail,
  getMedicationImageUrl,
  resolvePharmaceuticalForm,
  sanitizeMedicationText,
};

export interface MedicationValue {
  medication_id: string | null;
  custom_name: string | null;
  active_principle: string | null; 
}

interface MedicationPickerProps {
  value: MedicationValue;
  onChange: (v: MedicationValue) => void;
}

type Mode = 'catalog' | 'manual';

export function MedicationPicker({ value, onChange }: MedicationPickerProps) {
  const mode: Mode = value.medication_id ? 'catalog' : value.custom_name ? 'manual' : 'catalog';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [selectedMedication, setSelectedMedication] =
    useState<Medication | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: results = [], isLoading } = useMedicationSearch(searchTerm);

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const switchMode = (next: Mode) => {
    if (next === 'catalog') {
      onChange({ medication_id: null, custom_name: null, active_principle: null });
      setSelectedLabel(null);
      setSelectedMedication(null);
      setSearchTerm('');
    } else {
      onChange({ medication_id: null, custom_name: '', active_principle: null });
      setSelectedLabel(null);
      setSelectedMedication(null);
    }
  };

  const selectMedication = (m: Medication) => {
    onChange({
      medication_id: m.id,
      custom_name: null,
      active_principle: m.active_principle,
    });
    setSelectedMedication(m);
    setSelectedLabel(
      `${m.active_principle}${m.commercial_name ? ` (${m.commercial_name})` : ''}${m.presentation ? ` · ${m.presentation}` : ''}`,
    );
    setDropdownOpen(false);
    setSearchTerm('');
  };

  const clearSelection = () => {
    onChange({ medication_id: null, custom_name: null, active_principle: null });
    setSelectedLabel(null);
    setSelectedMedication(null);
    setSearchTerm('');
  };

  return (
    <div ref={containerRef} className="space-y-3">
      {/* Toggle */}
      <div className="flex gap-1.5 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] p-1">
        <button
          type="button"
          onClick={() => switchMode('catalog')}
          className={`
            flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition
            ${
              mode === 'catalog'
                ? 'bg-white text-[var(--color-vitaly-dark)] shadow-sm'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }
          `}
        >
          Escolher do catálogo
        </button>
        <button
          type="button"
          onClick={() => switchMode('manual')}
          className={`
            flex-1 rounded-lg px-3 py-2 text-xs font-semibold transition
            ${
              mode === 'manual'
                ? 'bg-white text-[var(--color-vitaly-dark)] shadow-sm'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }
          `}
        >
          Digitar manualmente
        </button>
      </div>

      {/* Catálogo */}
      {mode === 'catalog' && (
        <>
          {value.medication_id ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-vitaly-border)] bg-[var(--color-vitaly-light)] px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {selectedMedication ? (
                  <MedicationThumbnail medication={selectedMedication} />
                ) : (
                  <Check className="h-4 w-4 shrink-0 text-[var(--color-vitaly-primary)]" />
                )}
                <span className="truncate text-sm font-semibold text-[var(--color-vitaly-dark)]">
                  {selectedLabel ?? 'Medicamento selecionado'}
                </span>
              </div>
              <button
                type="button"
                onClick={clearSelection}
                aria-label="Remover seleção"
                className="shrink-0 rounded-lg p-1 text-[var(--color-vitaly-primary)] hover:bg-white/50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-4">
                <Search className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setDropdownOpen(true);
                  }}
                  onFocus={() => setDropdownOpen(true)}
                  placeholder="Busque por nome, princípio ativo ou laboratório…"
                  className="h-12 w-full bg-transparent text-sm text-[var(--color-text-main)] outline-none placeholder:text-[var(--color-text-muted)]"
                />
                {isLoading && searchTerm.trim().length >= 2 && (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--color-text-muted)]" />
                )}
              </div>

              {dropdownOpen && searchTerm.trim().length >= 2 && (
                <div className="absolute z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-xl">
                  {isLoading && (
                    <div className="p-4 text-center text-xs text-[var(--color-text-muted)]">
                      Buscando…
                    </div>
                  )}

                  {!isLoading && results.length === 0 && (
                    <div className="p-4 text-center text-xs text-[var(--color-text-muted)]">
                      Nenhum medicamento encontrado.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          switchMode('manual');
                          onChange({ medication_id: null, custom_name: searchTerm, active_principle: null });
                          setDropdownOpen(false);
                        }}
                        className="font-semibold text-[var(--color-vitaly-primary)] hover:underline"
                      >
                        Cadastrar como “{searchTerm}”
                      </button>
                    </div>
                  )}

                  {!isLoading && results.length > 0 && (
                    <ul>
                      {results.map((m) => (
                        <li key={m.id}>
                          <button
                            type="button"
                            onClick={() => selectMedication(m)}
                            className="flex w-full items-start gap-3 border-b border-[var(--color-border-subtle)] p-3 text-left transition last:border-b-0 hover:bg-[var(--color-vitaly-light)]/50"
                          >
                            <MedicationThumbnail medication={m} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                                {m.active_principle}
                              </p>
                              <p className="truncate text-xs text-[var(--color-text-muted)]">
                                {m.commercial_name}{m.presentation ? ` · ${m.presentation}` : ''}
                              </p>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Manual */}
      {mode === 'manual' && (
        <input
          type="text"
          value={value.custom_name ?? ''}
          onChange={(e) =>
            onChange({
              medication_id: null,
              custom_name: e.target.value,
              active_principle: null
            })
          }
          placeholder="Ex: Losartana 50mg"
          className="
            h-12 w-full rounded-xl border border-[var(--color-border-subtle)]
            bg-[var(--color-surface-bg)] px-4 text-sm
            text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)]
            transition focus:border-transparent focus:outline-none focus:ring-2
            focus:ring-[var(--color-vitaly-primary)]
          "
        />
      )}
    </div>
  );
}