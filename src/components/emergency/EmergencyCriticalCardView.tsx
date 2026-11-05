import {
  Activity,
  AlertTriangle,
  Droplets,
  HeartHandshake,
  HeartPulse,
  Phone,
  Pill,
  Scale,
  ShieldAlert,
  Stethoscope,
  UserRound,
} from 'lucide-react';

export interface CriticalProfileSnapshot {
  n: string; // Nome completo
  bt: string | null; // Tipo sanguíneo
  w: string | number | null; // Peso kg
  od: boolean | null; // Doador de órgãos
  al: string | null; // Alergias
  cc: string | null; // Condições crônicas
  cm: string | null; // Medicamentos contínuos
  sh: string | null; // Histórico cirúrgico
  nt: string | null; // Observações adicionais
  u: string | null; // Última atualização
  ct: {
    n: string; // Nome do contato
    p: string; // Telefone
    r?: string | null; // Parentesco
    pr?: boolean; // Contato principal
  }[];
}

export function encodeCriticalProfileSnapshot(
  snapshot: CriticalProfileSnapshot,
): string {
  try {
    const json = JSON.stringify(snapshot);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeCriticalProfileSnapshot(
  encoded: string | null | undefined,
): CriticalProfileSnapshot | null {
  if (!encoded) return null;
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4;
    const padded = pad ? base64 + '='.repeat(4 - pad) : base64;
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as CriticalProfileSnapshot;
  } catch {
    return null;
  }
}

export function formatOfflineQrText(s: CriticalProfileSnapshot): string {
  const lines: string[] = [
    '=== VITALY EMERGENCIA ===',
    `PACIENTE: ${s.n || 'Paciente'}`,
    `SANGUE: ${s.bt && s.bt !== 'DESCONHECIDO' ? s.bt : 'Nao inf.'} | PESO: ${s.w ? `${s.w}kg` : 'Nao inf.'} | DOADOR: ${s.od ? 'Sim' : 'Nao'}`,
    `ALERGIAS: ${s.al?.trim() || 'Nenhuma informada'}`,
    `CONDICOES: ${s.cc?.trim() || 'Nenhuma informada'}`,
    `MEDICAMENTOS: ${s.cm?.trim() || 'Nenhum informado'}`,
  ];
  if (s.sh?.trim()) {
    lines.push(`CIRURGIAS: ${s.sh.trim()}`);
  }
  if (s.nt?.trim()) {
    lines.push(`OBS: ${s.nt.trim()}`);
  }
  if (Array.isArray(s.ct) && s.ct.length > 0) {
    const cStr = s.ct
      .slice(0, 2)
      .map((c) => `${c.n || 'Contato'}${c.r ? ` (${c.r})` : ''}: ${c.p || ''}`)
      .join(' / ');
    lines.push(`CONTATOS: ${cStr}`);
  }
  return lines.join('\n');
}

interface EmergencyCriticalCardViewProps {
  data: CriticalProfileSnapshot;
  isPublicView?: boolean;
}

export function EmergencyCriticalCardView({
  data,
  isPublicView = false,
}: EmergencyCriticalCardViewProps) {
  const bloodTypeDisplay =
    data.bt && data.bt !== 'DESCONHECIDO' ? data.bt : 'Não informado';
  const contactList = Array.isArray(data.ct) ? data.ct : [];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-sm">
      {/* Faixa de Cabeçalho de Emergência */}
      <div className="bg-gradient-to-r from-red-700 to-red-600 px-5 py-4 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <ShieldAlert className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-red-100">
                Ficha Médica de Emergência · Vitaly
              </p>
              <h2 className="text-lg font-bold leading-tight sm:text-xl">
                {data.n || 'Paciente'}
              </h2>
            </div>
          </div>

          {data.bt && data.bt !== 'DESCONHECIDO' && (
            <div className="flex flex-col items-center rounded-xl bg-white px-3 py-1.5 text-red-700 shadow-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Sangue
              </span>
              <span className="text-lg font-extrabold leading-none">
                {data.bt}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Dados Vitais Rápidos */}
      <div className="grid grid-cols-3 divide-x divide-[var(--color-border-subtle)] border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/70">
        <div className="p-3.5 text-center">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)]">
            <Droplets className="h-3.5 w-3.5 text-red-600" aria-hidden />
            Tipo Sanguíneo
          </span>
          <p className="mt-0.5 text-sm font-bold text-[var(--color-text-main)]">
            {bloodTypeDisplay}
          </p>
        </div>

        <div className="p-3.5 text-center">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)]">
            <Scale className="h-3.5 w-3.5 text-[var(--color-vitaly-primary)]" aria-hidden />
            Peso Estimado
          </span>
          <p className="mt-0.5 text-sm font-bold text-[var(--color-text-main)]">
            {data.w ? `${data.w} kg` : 'Não informado'}
          </p>
        </div>

        <div className="p-3.5 text-center">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-text-muted)]">
            <HeartHandshake className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
            Doador de Órgãos
          </span>
          <p className="mt-0.5 text-sm font-bold text-[var(--color-text-main)]">
            {data.od ? 'Sim' : 'Não'}
          </p>
        </div>
      </div>

      {/* Corpo Clínico Crítico */}
      <div className="space-y-4 p-5">
        {/* Alergias (Destaque Semântico Crítico) */}
        <div
          className={`rounded-xl border p-4 ${
            data.al?.trim()
              ? 'border-red-200 bg-red-50/70'
              : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/50'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-800">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
            <span>Alergias Graves e Medicamentosas</span>
          </div>
          <p
            className={`mt-1.5 whitespace-pre-wrap text-sm leading-relaxed ${
              data.al?.trim()
                ? 'font-semibold text-red-950'
                : 'text-[var(--color-text-muted)]'
            }`}
          >
            {data.al?.trim() || 'Nenhuma alergia registrada neste perfil.'}
          </p>
        </div>

        {/* Grid 2 Colunas: Condições Crônicas + Medicamentos em Uso */}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/50 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              <Activity className="h-4 w-4 shrink-0 text-[var(--color-vitaly-primary)]" />
              <span>Condições Crônicas</span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-text-main)]">
              {data.cc?.trim() || 'Nenhuma condição crônica informada.'}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/50 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              <Pill className="h-4 w-4 shrink-0 text-[var(--color-vitaly-primary)]" />
              <span>Medicamentos Contínuos</span>
            </div>
            <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-text-main)]">
              {data.cm?.trim() || 'Nenhum medicamento contínuo informado.'}
            </p>
          </div>
        </div>

        {/* Histórico Cirúrgico e Observações */}
        {(data.sh?.trim() || data.nt?.trim()) && (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {data.sh?.trim() && (
              <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/50 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  <Stethoscope className="h-4 w-4 shrink-0 text-[var(--color-vitaly-primary)]" />
                  <span>Histórico Cirúrgico</span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-text-main)]">
                  {data.sh}
                </p>
              </div>
            )}

            {data.nt?.trim() && (
              <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)]/50 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  <HeartPulse className="h-4 w-4 shrink-0 text-[var(--color-vitaly-primary)]" />
                  <span>Observações para Socorristas</span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-text-main)]">
                  {data.nt}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Contatos de Emergência (Acionamento em 1 toque) */}
        <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--color-text-secondary)]">
              <UserRound className="h-4 w-4 text-[var(--color-vitaly-primary)]" />
              Contatos de Emergência
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              Toque para ligar
            </span>
          </div>

          {contactList.length === 0 ? (
            <p className="text-xs text-[var(--color-text-muted)]">
              Nenhum contato de emergência cadastrado.
            </p>
          ) : (
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {contactList.map((c, idx) => {
                const rawPhone = String(c?.p ?? '');
                const cleanPhone = rawPhone.replace(/\D/g, '');
                const contactName = c?.n || 'Contato de Emergência';

                return (
                  <li key={`${contactName}-${idx}`}>
                    <a
                      href={cleanPhone ? `tel:${cleanPhone}` : '#'}
                      className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-3.5 py-2.5 transition hover:border-emerald-300 hover:bg-emerald-50/60"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--color-text-main)]">
                          {contactName}
                        </p>
                        <p className="truncate text-xs text-[var(--color-text-muted)]">
                          {c?.r ? `${c.r} · ` : ''}
                          {rawPhone || 'Telefone não informado'}
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-2xs">
                        <Phone className="h-4 w-4" aria-hidden />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Rodapé informativo */}
      {isPublicView && (
        <div className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-bg)] px-5 py-3 text-center text-xs text-[var(--color-text-muted)]">
          Informações fornecidas pelo titular no prontuário Vitaly para uso
          exclusivo em atendimento de urgência e emergência.
        </div>
      )}
    </div>
  );
}
