import { useState } from 'react';
import {
  AlertTriangle,
  Droplets,
  Heart,
  HeartPulse,
  Info,
  Phone,
  Pill,
  Scissors,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Activity,
  Share2,
  Copy,
  Printer,
  MessageCircle,
  Check,
} from 'lucide-react';

import type { EmergencyContact, BloodType } from '@/types';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface EmergencyPublicData {
  profile_name: string;
  blood_type: BloodType | null;
  weight_kg: string | null;
  is_organ_donor: boolean;
  allergies_list: string | null;
  continuous_medications: string | null;
  chronic_conditions_list: string | null;
  surgical_history: string | null;
  additional_notes: string | null;
  last_updated_at: string;
  contacts: EmergencyContact[];
}

interface EmergencyPublicContentProps {
  data: EmergencyPublicData;
  /** Token público — necessário para montar a URL de compartilhamento. */
  publicToken?: string;
}

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function maskPhone(raw: string): string {
  const d = raw.replace(/\D/g, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return raw;
}

function telHref(raw: string): string {
  return `tel:${raw.replace(/\D/g, '')}`;
}

function whatsappHref(raw: string): string {
  const d = raw.replace(/\D/g, '');
  const withCountry = d.startsWith('55') ? d : `55${d}`;
  return `https://wa.me/${withCountry}`;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

// ─────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────

export function EmergencyPublicContent({
  data,
  publicToken,
}: EmergencyPublicContentProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = publicToken
    ? `${window.location.origin}/emergency/public/${publicToken}`
    : window.location.href;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copie o link abaixo:', shareUrl);
    }
  };

  const handleWhatsAppShare = () => {
    const text = `🚨 Ficha de emergência de ${data.profile_name}\n\n${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const handleNativeShare = async () => {
    if (!('share' in navigator)) return;
    try {
      await navigator.share({
        title: `Ficha de emergência - ${data.profile_name}`,
        text: `Informações críticas de saúde de ${data.profile_name}`,
        url: shareUrl,
      });
    } catch {
      /* cancelado */
    }
  };

  const hasNativeShare =
    typeof navigator !== 'undefined' && 'share' in navigator;

  const hasBloodType = data.blood_type && data.blood_type !== 'DESCONHECIDO';
  const hasAllergies = !!data.allergies_list?.trim();
  const hasChronic = !!data.chronic_conditions_list?.trim();
  const hasMeds = !!data.continuous_medications?.trim();
  const hasSurgery = !!data.surgical_history?.trim();
  const hasNotes = !!data.additional_notes?.trim();
  const hasContacts = data.contacts.length > 0;

  return (
    <div className="emergency-public-content space-y-4">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .emergency-public-content { padding: 0 !important; }
          .emergency-public-content > section,
          .emergency-public-content > div { break-inside: avoid; }
          body { background: white !important; }
        }
      `}</style>

      {/* Header */}
      <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--color-sos)] to-[var(--color-sos-hover)] text-white shadow-lg">
        <div className="flex items-center gap-2 border-b border-white/20 px-5 py-3">
          <ShieldAlert className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-widest">
            Ficha de emergência
          </span>
        </div>
        <div className="px-5 pb-5 pt-4">
          <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">
            {data.profile_name}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-white/80">
            <Clock className="h-3.5 w-3.5" />
            Atualizada em {formatDateTime(data.last_updated_at)}
          </p>
        </div>
      </div>

      {/* Barra de compartilhamento (não imprime) */}
      <section className="no-print flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleWhatsAppShare}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1eb85a] active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-main)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40 active:scale-[0.98]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-600" />
              Copiado!
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copiar link
            </>
          )}
        </button>
        {hasNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-main)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40 active:scale-[0.98]"
          >
            <Share2 className="h-4 w-4" />
            Compartilhar
          </button>
        )}
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text-main)] transition hover:border-[var(--color-vitaly-border)] hover:bg-[var(--color-vitaly-light)]/40 active:scale-[0.98]"
        >
          <Printer className="h-4 w-4" />
          Imprimir
        </button>
      </section>

      {/* SAMU / Bombeiros (não imprime) */}
      <section className="no-print grid grid-cols-2 gap-2">
        <EmergencyCallButton number="192" label="SAMU" />
        <EmergencyCallButton number="193" label="Bombeiros" />
      </section>

      {/* Sinais vitais */}
      <section className="grid gap-3 sm:grid-cols-2">
        {hasBloodType && (
          <Card
            icon={<Droplets className="h-4 w-4" />}
            label="Tipo sanguíneo"
            tone="critical"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-4xl font-black tracking-tight text-[var(--color-text-main)]">
                {data.blood_type}
              </span>
              {data.is_organ_donor && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase text-emerald-800">
                  Doador
                </span>
              )}
            </div>
          </Card>
        )}

        {data.weight_kg && (
          <Card
            icon={<Activity className="h-4 w-4" />}
            label="Peso"
            tone="neutral"
          >
            <span className="text-2xl font-bold tabular-nums text-[var(--color-text-main)]">
              {data.weight_kg}{' '}
              <span className="text-base font-normal">kg</span>
            </span>
          </Card>
        )}

        {!hasBloodType && (
          <Card
            icon={<Droplets className="h-4 w-4" />}
            label="Tipo sanguíneo"
            tone="neutral"
          >
            <span className="text-base text-[var(--color-text-muted)]">
              Não informado
            </span>
          </Card>
        )}
      </section>

      {/* Alergias */}
      <Card
        icon={<AlertTriangle className="h-4 w-4" />}
        label="Alergias"
        tone={hasAllergies ? 'critical' : 'neutral'}
      >
        {hasAllergies ? (
          <p className="text-lg font-bold leading-snug text-[var(--color-sos)]">
            {data.allergies_list}
          </p>
        ) : (
          <p className="text-sm text-[var(--color-text-muted)]">
            Nenhuma alergia cadastrada
          </p>
        )}
      </Card>

      {/* Condições crônicas */}
      <Card
        icon={<HeartPulse className="h-4 w-4" />}
        label="Condições crônicas"
        tone="neutral"
      >
        {hasChronic ? (
          <p className="text-base text-[var(--color-text-main)]">
            {data.chronic_conditions_list}
          </p>
        ) : (
          <p className="text-sm text-[var(--color-text-muted)]">
            Nenhuma condição registrada
          </p>
        )}
      </Card>

      {/* Medicamentos */}
      <Card
        icon={<Pill className="h-4 w-4" />}
        label="Medicamentos contínuos"
        tone="neutral"
      >
        {hasMeds ? (
          <p className="whitespace-pre-line text-base text-[var(--color-text-main)]">
            {data.continuous_medications}
          </p>
        ) : (
          <p className="text-sm text-[var(--color-text-muted)]">
            Nenhum medicamento em uso registrado
          </p>
        )}
      </Card>

      {/* Histórico cirúrgico */}
      <Card
        icon={<Scissors className="h-4 w-4" />}
        label="Histórico cirúrgico"
        tone="neutral"
      >
        {hasSurgery ? (
          <p className="whitespace-pre-line text-base text-[var(--color-text-main)]">
            {data.surgical_history}
          </p>
        ) : (
          <p className="text-sm text-[var(--color-text-muted)]">
            Nenhuma cirurgia registrada
          </p>
        )}
      </Card>

      {/* Observações */}
      {hasNotes && (
        <Card
          icon={<Info className="h-4 w-4" />}
          label="Observações"
          tone="neutral"
        >
          <p className="whitespace-pre-line text-sm text-[var(--color-text-main)]">
            {data.additional_notes}
          </p>
        </Card>
      )}

      {/* Contatos */}
      {hasContacts && (
        <section className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-5">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[var(--color-text-main)]">
            <Phone className="h-4 w-4" />
            Contatos de emergência
          </h2>
          <ul className="space-y-2">
            {data.contacts
              .slice()
              .sort((a, b) => a.priority_order - b.priority_order)
              .map((c) => (
                <ContactRow key={c.id} contact={c} />
              ))}
          </ul>
        </section>
      )}

      <footer className="mt-8 text-center text-xs text-[var(--color-text-muted)]">
        <p className="flex items-center justify-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          Dados verificados pelo Vitaly
        </p>
        <p className="mt-1">
          Esta ficha mostra apenas informações críticas. Não substitui
          avaliação médica.
        </p>
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────

type Tone = 'critical' | 'neutral';

function Card({
  icon,
  label,
  tone,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  tone: Tone;
  children: React.ReactNode;
}) {
  const isCritical = tone === 'critical';
  return (
    <div
      className={`rounded-2xl border p-5 ${
        isCritical
          ? 'border-[var(--color-sos)]/30 bg-[var(--color-critical-bg)]'
          : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]'
      }`}
    >
      <div
        className={`mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${
          isCritical
            ? 'text-[var(--color-sos)]'
            : 'text-[var(--color-text-muted)]'
        }`}
      >
        {icon}
        {label}
      </div>
      {children}
    </div>
  );
}

function ContactRow({ contact }: { contact: EmergencyContact }) {
  const isPrimary = contact.priority_order === 1;

  return (
    <li
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 ${
        isPrimary
          ? 'border-[var(--color-sos)]/30 bg-[var(--color-critical-bg)]'
          : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]'
      }`}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-[var(--color-text-main)]">
            {contact.contact_name}
          </p>
          {isPrimary && (
            <span className="rounded-full bg-[var(--color-sos)] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              Principal
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
          {contact.relationship ?? 'Contato'}
          {contact.phone_secondary && (
            <> · {maskPhone(contact.phone_secondary)}</>
          )}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <a
          href={whatsappHref(contact.phone_number)}
          target="_blank"
          rel="noreferrer"
          aria-label={`WhatsApp de ${contact.contact_name}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#25D366] text-white transition hover:bg-[#1eb85a] active:scale-95"
        >
          <MessageCircle className="h-4 w-4" />
        </a>
        <a
          href={telHref(contact.phone_number)}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700 active:scale-95"
        >
          <Phone className="h-4 w-4" />
          {maskPhone(contact.phone_number)}
        </a>
      </div>
    </li>
  );
}

function EmergencyCallButton({
  number,
  label,
}: {
  number: '192' | '193';
  label: string;
}) {
  const isSamu = number === '192';
  return (
    <a
      href={`tel:${number}`}
      className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-4 py-4 text-center transition active:scale-[0.98] ${
        isSamu
          ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
          : 'border-orange-600 bg-orange-600 text-white hover:bg-orange-700'
      }`}
    >
      <Heart className="h-5 w-5" />
      <span className="text-xs font-bold uppercase tracking-wide opacity-90">
        {label}
      </span>
      <span className="text-2xl font-black tabular-nums">{number}</span>
    </a>
  );
}