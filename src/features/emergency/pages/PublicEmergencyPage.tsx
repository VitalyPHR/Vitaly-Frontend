import { useParams } from 'react-router-dom';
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
} from 'lucide-react';

import { usePublicEmergency } from '@/hooks/usePublicEmergency';
import type { EmergencyContact } from '@/types';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function maskPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return raw;
}

function telHref(raw: string): string {
  return `tel:${raw.replace(/\D/g, '')}`;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

// ─────────────────────────────────────────────────────────────
// Página
// ─────────────────────────────────────────────────────────────

export function PublicEmergencyPage() {
  const { token } = useParams<{ token: string }>();
  const query = usePublicEmergency(token);

  // ── Loading ───────────────────────────────────────────
  if (query.isLoading) {
    return (
      <Screen>
        <div className="mx-auto max-w-2xl space-y-4 px-4 py-10">
          <div className="h-20 animate-pulse rounded-2xl bg-red-100" />
          <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </Screen>
    );
  }

  // ── Erro / token inválido ─────────────────────────────
  if (query.isError || !query.data) {
    return (
      <Screen>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-700">
            <ShieldAlert className="h-8 w-8" />
          </span>
          <h1 className="text-xl font-bold text-slate-900">
            Ficha não encontrada
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            O QR Code pode ter expirado, sido revogado ou o link está incorreto.
          </p>
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-left">
            <p className="flex items-center gap-2 text-sm font-bold text-red-800">
              <AlertTriangle className="h-4 w-4" />
              Em caso de emergência real
            </p>
            <p className="mt-1 text-xs text-red-700">
              Ligue imediatamente para o SAMU (192) ou Bombeiros (193).
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <EmergencyCallButton number="192" label="SAMU" />
              <EmergencyCallButton number="193" label="Bombeiros" />
            </div>
          </div>
        </div>
      </Screen>
    );
  }

  const data = query.data;
  const hasBloodType = data.blood_type && data.blood_type !== 'DESCONHECIDO';
  const hasAllergies = !!data.allergies_list?.trim();
  const hasChronic = !!data.chronic_conditions_list?.trim();
  const hasMeds = !!data.continuous_medications?.trim();
  const hasSurgery = !!data.surgical_history?.trim();
  const hasNotes = !!data.additional_notes?.trim();
  const hasContacts = data.contacts.length > 0;

  return (
    <Screen>
      <div className="mx-auto max-w-2xl px-4 py-6 sm:py-10">
        {/* ── Banner de emergência ──────────────────────── */}
        <div className="mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-red-600 to-red-700 text-white shadow-lg">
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

        {/* ── Ações de emergência (fixo logo no topo, acesso rápido) ── */}
        <section className="mb-5 grid grid-cols-2 gap-2">
          <EmergencyCallButton number="192" label="SAMU" />
          <EmergencyCallButton number="193" label="Bombeiros" />
        </section>

        {/* ── Grid de sinais vitais ─────────────────────── */}
        <section className="mb-4 grid gap-3 sm:grid-cols-2">
          {hasBloodType && (
            <Card
              icon={<Droplets className="h-5 w-5" />}
              label="Tipo sanguíneo"
              tone="critical"
              big
            >
              <div className="flex items-baseline justify-between">
                <span className="text-4xl font-black tracking-tight">
                  {data.blood_type}
                </span>
                {data.is_organ_donor && (
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-[10px] font-bold uppercase text-emerald-800">
                    Doador
                  </span>
                )}
              </div>
            </Card>
          )}

          {data.weight_kg && (
            <Card
              icon={<Activity className="h-5 w-5" />}
              label="Peso"
              tone="neutral"
            >
              <span className="text-2xl font-bold tabular-nums">
                {data.weight_kg} <span className="text-base font-normal">kg</span>
              </span>
            </Card>
          )}

          {!hasBloodType && (
            <Card
              icon={<Droplets className="h-5 w-5" />}
              label="Tipo sanguíneo"
              tone="neutral"
            >
              <span className="text-base text-slate-500">
                Não informado
              </span>
            </Card>
          )}
        </section>

        {/* ── Alergias (sempre crítico) ─────────────────── */}
        <Card
          icon={<AlertTriangle className="h-5 w-5" />}
          label="Alergias"
          tone={hasAllergies ? 'critical' : 'neutral'}
          className="mb-4"
        >
          {hasAllergies ? (
            <p className="text-lg font-bold leading-snug text-red-900">
              {data.allergies_list}
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              Nenhuma alergia cadastrada
            </p>
          )}
        </Card>

        {/* ── Condições crônicas ─────────────────────────── */}
        <Card
          icon={<HeartPulse className="h-5 w-5" />}
          label="Condições crônicas"
          tone="neutral"
          className="mb-4"
        >
          {hasChronic ? (
            <p className="text-base text-slate-800">
              {data.chronic_conditions_list}
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              Nenhuma condição registrada
            </p>
          )}
        </Card>

        {/* ── Medicamentos contínuos ─────────────────────── */}
        <Card
          icon={<Pill className="h-5 w-5" />}
          label="Medicamentos contínuos"
          tone="neutral"
          className="mb-4"
        >
          {hasMeds ? (
            <p className="whitespace-pre-line text-base text-slate-800">
              {data.continuous_medications}
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              Nenhum medicamento em uso registrado
            </p>
          )}
        </Card>

        {/* ── Histórico cirúrgico ────────────────────────── */}
        <Card
          icon={<Scissors className="h-5 w-5" />}
          label="Histórico cirúrgico"
          tone="neutral"
          className="mb-4"
        >
          {hasSurgery ? (
            <p className="whitespace-pre-line text-base text-slate-800">
              {data.surgical_history}
            </p>
          ) : (
            <p className="text-sm text-slate-500">
              Nenhuma cirurgia registrada
            </p>
          )}
        </Card>

        {/* ── Observações ────────────────────────────────── */}
        {hasNotes && (
          <Card
            icon={<Info className="h-5 w-5" />}
            label="Observações"
            tone="neutral"
            className="mb-4"
          >
            <p className="whitespace-pre-line text-sm text-slate-800">
              {data.additional_notes}
            </p>
          </Card>
        )}

        {/* ── Contatos de emergência ─────────────────────── */}
        {hasContacts && (
          <section className="mb-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-700">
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

        {/* ── Rodapé ─────────────────────────────────────── */}
        <footer className="mt-8 text-center text-xs text-slate-500">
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
    </Screen>
  );
}

// ─────────────────────────────────────────────────────────────
// Sub-componentes
// ─────────────────────────────────────────────────────────────

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {children}
    </div>
  );
}

type Tone = 'critical' | 'neutral';

function Card({
  icon,
  label,
  tone,
  big = false,
  className = '',
  children,
}: {
  icon: React.ReactNode;
  label: string;
  tone: Tone;
  big?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const isCritical = tone === 'critical';
  return (
    <div
      className={`
        rounded-2xl border bg-white p-5
        ${
          isCritical
            ? 'border-red-200 bg-red-50/40'
            : 'border-slate-200'
        }
        ${className}
      `}
    >
      <div
        className={`
          mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide
          ${isCritical ? 'text-red-700' : 'text-slate-500'}
        `}
      >
        {icon}
        {label}
      </div>
      <div className={big ? '' : 'text-slate-900'}>{children}</div>
    </div>
  );
}

function ContactRow({ contact }: { contact: EmergencyContact }) {
  const isPrimary = contact.priority_order === 1;

  return (
    <li
      className={`
        flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3
        ${
          isPrimary
            ? 'border-red-200 bg-red-50'
            : 'border-slate-200 bg-slate-50'
        }
      `}
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-slate-900">
            {contact.contact_name}
          </p>
          {isPrimary && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
              Principal
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-slate-600">
          {contact.relationship ?? 'Contato'}
          {contact.phone_secondary && (
            <> · {maskPhone(contact.phone_secondary)}</>
          )}
        </p>
      </div>

      <a
        href={telHref(contact.phone_number)}
        className="
          inline-flex shrink-0 items-center gap-2 rounded-xl
          bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white
          transition hover:bg-emerald-700 active:scale-95
        "
      >
        <Phone className="h-4 w-4" />
        {maskPhone(contact.phone_number)}
      </a>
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
      className={`
        flex flex-col items-center gap-1 rounded-2xl border-2 px-4 py-4
        text-center transition active:scale-[0.98]
        ${
          isSamu
            ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
            : 'border-orange-600 bg-orange-600 text-white hover:bg-orange-700'
        }
      `}
    >
      <Heart className="h-5 w-5" />
      <span className="text-xs font-bold uppercase tracking-wide opacity-90">
        {label}
      </span>
      <span className="text-2xl font-black tabular-nums">{number}</span>
    </a>
  );
}