import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CalendarDays,
  FileText,
  FolderOpen,
  Heart,
  Home,
  Pill,
  Plus,
  QrCode,
  Search,
  Settings,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';

import { useProfile } from '@/hooks/useProfile';
import { useTreatments } from '@/hooks/useTreatments';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { describeSchedule, medicationDisplayName } from '@/utils/treatmentHelpers';

interface CommandItem {
  id: string;
  group: 'Ações Rápidas' | 'Medicamentos Ativos' | 'Pacientes / Perfis' | 'Telas do Sistema';
  label: string;
  subtitle: string;
  keywords: string;
  icon: LucideIcon;
  tone?: 'default' | 'primary' | 'critical';
  onSelect: () => void;
}

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPaletteModal({ open, onClose }: CommandPaletteModalProps) {
  const navigate = useNavigate();
  const { activeProfile, availableProfiles, setActiveProfile } = useProfile();
  const { data: treatments = [] } = useTreatments(activeProfile?.id);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const go = (path: string) => () => {
      onClose();
      navigate(path);
    };

    const quickActions: CommandItem[] = [
      {
        id: 'act-new-treatment',
        group: 'Ações Rápidas',
        label: 'Adicionar novo medicamento / tratamento',
        subtitle: 'Cadastrar posologia, horários e controle de estoque',
        keywords: 'novo remedio medicamento tratamento receita posologia',
        icon: Plus,
        tone: 'primary',
        onSelect: go(ROUTE_PATHS.TREATMENT_NEW),
      },
      {
        id: 'act-upload-doc',
        group: 'Ações Rápidas',
        label: 'Enviar exame, receita ou documento médico',
        subtitle: 'Upload com leitura inteligente para o prontuário',
        keywords: 'upload enviar documento exame receita pdf foto laudo',
        icon: Upload,
        tone: 'primary',
        onSelect: go(ROUTE_PATHS.DOCUMENT_UPLOAD),
      },
      {
        id: 'act-qrcode',
        group: 'Ações Rápidas',
        label: 'Exibir QR Code de Emergência',
        subtitle: 'Cartão rápido para socorristas e pronto-atendimento',
        keywords: 'qr code emergencia cartao socorro alergia sangue',
        icon: QrCode,
        onSelect: go(ROUTE_PATHS.EMERGENCY_QRCODE),
      },
    ];

    const medicationItems: CommandItem[] = treatments.map((t) => {
      const name = medicationDisplayName(t);
      return {
        id: `med-${t.id}`,
        group: 'Medicamentos Ativos',
        label: name,
        subtitle: `${t.dosage_instruction} · ${describeSchedule(t)}`,
        keywords: `${name} ${t.dosage_instruction} ${t.prescribing_doctor_name ?? ''} remedio medicamento`,
        icon: Pill,
        onSelect: go(ROUTE_PATHS.TREATMENT_DETAIL.replace(':id', t.id)),
      };
    });

    const profileItems: CommandItem[] = availableProfiles.map((p) => {
      const isCurrent = p.id === activeProfile?.id;
      return {
        id: `prof-${p.id}`,
        group: 'Pacientes / Perfis',
        label: `${p.full_name}${isCurrent ? ' (Perfil ativo)' : ''}`,
        subtitle:
          p.profile_type === 'TITULAR'
            ? 'Paciente titular'
            : 'Dependente em acompanhamento',
        keywords: `paciente perfil ${p.full_name} trocar alternar`,
        icon: UserCheck,
        onSelect: () => {
          setActiveProfile(p);
          onClose();
        },
      };
    });

    const screenItems: CommandItem[] = [
      {
        id: 'nav-dashboard',
        group: 'Telas do Sistema',
        label: 'Início · Visão Geral do Dia',
        subtitle: 'Resumo diário, próximas doses e alertas clínicos',
        keywords: 'inicio dashboard painel home hoje',
        icon: Home,
        onSelect: go(ROUTE_PATHS.DASHBOARD),
      },
      {
        id: 'nav-prontuario',
        group: 'Telas do Sistema',
        label: 'Prontuário Digital',
        subtitle: 'Histórico clínico, exames laboratoriais, vacinas e condições',
        keywords: 'prontuario ficha clinica exames vacinas historico saude',
        icon: FileText,
        onSelect: go(ROUTE_PATHS.PRONTUARIOS),
      },
      {
        id: 'nav-treatments',
        group: 'Telas do Sistema',
        label: 'Medicamentos e Tratamentos',
        subtitle: 'Gestão de remédios, estoque, bulas e interações',
        keywords: 'medicamentos remedios tratamentos estoque bula interacoes',
        icon: Pill,
        onSelect: go(ROUTE_PATHS.TREATMENTS),
      },
      {
        id: 'nav-timeline',
        group: 'Telas do Sistema',
        label: 'Lembretes e Horários (Linha do Tempo)',
        subtitle: 'Cronograma completo de doses diárias e histórico',
        keywords: 'lembretes horarios agenda linha do tempo timeline calendario',
        icon: CalendarDays,
        onSelect: go(ROUTE_PATHS.TIMELINE),
      },
      {
        id: 'nav-emergency-profile',
        group: 'Telas do Sistema',
        label: 'Perfil de Emergência e Alergias',
        subtitle: 'Tipo sanguíneo, alergias graves, doador e contatos',
        keywords: 'emergencia perfil critico alergias tipo sanguineo contatos',
        icon: ShieldCheck,
        onSelect: go(ROUTE_PATHS.EMERGENCY_PROFILE),
      },
      {
        id: 'nav-caregivers',
        group: 'Telas do Sistema',
        label: 'Compartilhamento e Cuidadores',
        subtitle: 'Gerenciar acesso de familiares, médicos e cuidadores',
        keywords: 'cuidadores compartilhamento familia convites acesso',
        icon: Heart,
        onSelect: go(ROUTE_PATHS.CAREGIVER_DASHBOARD),
      },
      {
        id: 'nav-dependents',
        group: 'Telas do Sistema',
        label: 'Dependentes e Família',
        subtitle: 'Perfis de filhos, idosos ou familiares sob seu cuidado',
        keywords: 'dependentes familia idosos criancas perfis',
        icon: Users,
        onSelect: go(ROUTE_PATHS.DEPENDENTS),
      },
      {
        id: 'nav-documents',
        group: 'Telas do Sistema',
        label: 'Documentos e Receitas Médicas',
        subtitle: 'Repositório de laudos, receitas e exames digitalizados',
        keywords: 'documentos receitas exames arquivos pdf',
        icon: FolderOpen,
        onSelect: go(ROUTE_PATHS.DOCUMENTS),
      },
      {
        id: 'nav-ai',
        group: 'Telas do Sistema',
        label: 'Assistente IA de Saúde',
        subtitle: 'Análise auxiliar e apoio informativo ao prontuário',
        keywords: 'ia inteligencia artificial diagnostico assistente',
        icon: Brain,
        onSelect: go(ROUTE_PATHS.AI_DIAGNOSIS),
      },
      {
        id: 'nav-settings',
        group: 'Telas do Sistema',
        label: 'Configurações e Acessibilidade',
        subtitle: 'Modo idoso, tema escuro, notificações e segurança',
        keywords: 'configuracoes ajustes modo idoso tema escuro conta',
        icon: Settings,
        onSelect: go(ROUTE_PATHS.SETTINGS),
      },
      {
        id: 'nav-sos',
        group: 'Telas do Sistema',
        label: 'SOS Emergência',
        subtitle: 'Acionar protocolo de ajuda imediata para os contatos',
        keywords: 'sos emergencia socorro ajuda urgente',
        icon: AlertTriangle,
        tone: 'critical',
        onSelect: go(ROUTE_PATHS.EMERGENCY_SOS),
      },
    ];

    return [...quickActions, ...medicationItems, ...profileItems, ...screenItems];
  }, [activeProfile?.id, availableProfiles, navigate, onClose, setActiveProfile, treatments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].onSelect();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  if (!open) return null;

  // Group items preserving order
  const groups = Array.from(new Set(filtered.map((i) => i.group)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/45 px-4 pt-[10vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Busca rápida global"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-2xl animate-fadeIn">
        {/* Input de busca */}
        <div className="flex items-center gap-3 border-b border-[var(--color-border-subtle)] px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-[var(--color-vitaly-primary)]" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar medicamento, paciente, exame ou tela..."
            className="w-full bg-transparent text-base text-[var(--color-text-main)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar busca"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] hover:bg-[var(--color-surface-bg)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-2 py-1 text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]"
          >
            ESC
          </button>
        </div>

        {/* Resultados */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[var(--color-text-main)]">
                Nenhum resultado para “{query}”
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                Tente buscar pelo nome de um remédio, paciente ou funcionalidade (ex.: Prontuário, QR Code).
              </p>
            </div>
          ) : (
            groups.map((groupName) => {
              const groupItems = filtered.filter((i) => i.group === groupName);
              return (
                <div key={groupName} className="mb-3 last:mb-0">
                  <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                    {groupName}
                  </p>
                  <ul className="space-y-0.5">
                    {groupItems.map((item) => {
                      const flatIndex = filtered.indexOf(item);
                      const isSelected = flatIndex === selectedIndex;
                      const Icon = item.icon;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onMouseEnter={() => setSelectedIndex(flatIndex)}
                            onClick={item.onSelect}
                            className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                              isSelected
                                ? 'bg-[var(--color-vitaly-light)] text-[var(--color-text-main)]'
                                : 'hover:bg-[var(--color-surface-bg)]'
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                item.tone === 'critical'
                                  ? 'bg-red-50 text-[var(--color-sos)]'
                                  : item.tone === 'primary' || isSelected
                                    ? 'bg-[var(--color-vitaly-primary)] text-white'
                                    : 'bg-[var(--color-surface-bg)] text-[var(--color-text-muted)]'
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                                {item.label}
                              </p>
                              <p className="truncate text-xs text-[var(--color-text-muted)]">
                                {item.subtitle}
                              </p>
                            </div>
                            <ArrowRight
                              className={`h-4 w-4 shrink-0 transition ${
                                isSelected
                                  ? 'translate-x-0.5 text-[var(--color-vitaly-primary)]'
                                  : 'text-transparent'
                              }`}
                              aria-hidden
                            />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })
          )}
        </div>

        {/* Rodapé de dicas */}
        <div className="flex items-center justify-between border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-4 py-2.5 text-xs text-[var(--color-text-muted)]">
          <span>Use ↑↓ para navegar e Enter para abrir</span>
          <span className="hidden sm:inline">Atalho global: Ctrl + K</span>
        </div>
      </div>
    </div>
  );
}

