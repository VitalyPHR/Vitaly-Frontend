import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useProfile } from '@/hooks/useProfile';
import { ROUTE_PATHS } from '@/routes/routePaths';
import { treatmentService } from '@/services/treatmentService';
import { loadScheduleHistory, localDayKey } from '../utils/medicationTimeline';
import {
  consultationDoses,
  consultationPeriod,
} from '../utils/consultationReport';
import './ConsultationReportPage.css';

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
});

function formatTakenTime(value: string | null) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? dateTime.format(date) : '—';
}

export function ConsultationReportPage() {
  const { activeProfile } = useProfile();
  const profileId = activeProfile?.id;
  const [reportTime] = useState(() => new Date());
  const { from, to } = consultationPeriod(reportTime);
  const treatments = useQuery({
    queryKey: ['treatments', profileId, 'consultation'],
    queryFn: ({ signal }) =>
      treatmentService.listActiveForReport(profileId!, signal),
    enabled: !!profileId,
    gcTime: 0,
  });
  const year = reportTime.getFullYear();
  const month = reportTime.getMonth();
  const day = reportTime.getDate();
  const history = useQuery({
    queryKey: ['treatment-schedules', 'consultation', profileId, from, to],
    queryFn: ({ signal }) =>
      loadScheduleHistory(
        profileId!,
        {
          // The API filters dates in the server time zone. Trim to local days below.
          from_date: localDayKey(new Date(year, month, day - 30)),
          to_date: localDayKey(new Date(year, month, day + 1)),
        },
        (filters) => treatmentService.listSchedulesPaginated(filters, signal),
        signal
      ),
    enabled: !!profileId,
    gcTime: 0,
  });
  const ready = !!activeProfile && treatments.isSuccess && history.isSuccess;
  const failed = treatments.isError || history.isError;
  const doses = consultationDoses(history.data ?? [], reportTime);
  const report = ready && (
    <article className="consultation-report space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Relatório para consulta</h1>
        <p>{activeProfile.full_name}</p>
        <p>
          Período de {from.split('-').reverse().join('/')} a{' '}
          {to.split('-').reverse().join('/')}
        </p>
      </header>
      <section>
        <h2 className="mb-2 text-lg font-semibold">Tratamentos ativos</h2>
        {treatments.data.length === 0 ? (
          <p>Nenhum tratamento ativo.</p>
        ) : (
          <ul className="list-disc space-y-1 pl-5">
            {treatments.data.map((treatment) => (
              <li key={treatment.id}>
                <strong>
                  {treatment.medication_name ||
                    treatment.custom_medication_name ||
                    'Medicamento'}
                </strong>
                {' · '}
                {treatment.dosage_instruction}
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="mb-2 text-lg font-semibold">Histórico de doses</h2>
        {doses.length === 0 ? (
          <p>Nenhuma dose agendada no período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  <th scope="col">Agendada</th>
                  <th scope="col">Medicamento</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Tomada</th>
                </tr>
              </thead>
              <tbody>
                {doses.map(({ schedule, scheduled }) => (
                  <tr key={schedule.id}>
                    <td>{dateTime.format(scheduled)}</td>
                    <td>
                      {schedule.medication_name ||
                        schedule.custom_medication_name ||
                        'Medicamento'}
                    </td>
                    <td>{schedule.status_display}</td>
                    <td>{formatTakenTime(schedule.taken_datetime)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </article>
  );

  return (
    <div className="space-y-4 text-text-main">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          className="underline underline-offset-4"
          to={ROUTE_PATHS.TIMELINE}
        >
          Voltar para a linha do tempo
        </Link>
        {ready && (
          <button
            type="button"
            className="min-h-11 rounded-xl bg-vitaly-primary px-4 text-sm font-semibold text-white"
            onClick={() => window.print()}
          >
            Imprimir ou salvar em PDF
          </button>
        )}
      </div>
      {!profileId && (
        <p role="status">Selecione um perfil para gerar o relatório.</p>
      )}
      {profileId && !ready && !failed && (
        <p role="status">Carregando relatório…</p>
      )}
      {profileId && failed && (
        <div role="alert">
          <p>Não foi possível carregar o relatório completo.</p>
          <button
            type="button"
            className="underline"
            onClick={() => {
              void treatments.refetch();
              void history.refetch();
            }}
          >
            Tentar novamente
          </button>
        </div>
      )}
      {report}
      {report &&
        createPortal(
          <div className="consultation-report-print">{report}</div>,
          document.body
        )}
    </div>
  );
}
