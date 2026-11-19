import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

process.env.TZ = 'America/Sao_Paulo';

const helpersSource = readFileSync(
  new URL('../src/utils/treatmentHelpers.ts', import.meta.url),
  'utf8'
);
const dashboardSource = readFileSync(
  new URL('../src/features/dashboard/utils/dashboardHelpers.ts', import.meta.url),
  'utf8'
);

const helpersTranspiled = ts.transpileModule(helpersSource, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2023,
    module: ts.ModuleKind.ESNext,
  },
}).outputText;

const helpersDataUrl = `data:text/javascript;base64,${Buffer.from(helpersTranspiled).toString('base64')}`;

const dashboardTranspiled = ts.transpileModule(
  dashboardSource.replace(
    /from ['"]@\/utils\/treatmentHelpers['"]/,
    `from '${helpersDataUrl}'`
  ),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2023,
      module: ts.ModuleKind.ESNext,
    },
  }
).outputText;

const {
  formatPortugueseDate,
  getCurrentWeekDays,
  getDayAdherenceStatus,
  getShiftForDate,
  parseDosageAndInstruction,
  estimateLowStockAlert,
} = await import(
  `data:text/javascript;base64,${Buffer.from(dashboardTranspiled).toString('base64')}`
);

test('formats Portuguese dates with proper capitalization (only weekday capitalized)', () => {
  const date = new Date(2026, 10, 19, 14, 0, 0); // Quinta-feira, 19 de novembro de 2026
  assert.equal(formatPortugueseDate(date), 'Quinta-feira, 19 de novembro');
});

test('generates Monday-to-Sunday week strip containing reference date', () => {
  const thursday = new Date(2026, 10, 19, 14, 0, 0);
  const days = getCurrentWeekDays(thursday);
  assert.equal(days.length, 7);
  assert.deepEqual(
    days.map((d) => d.shortWeekday),
    ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
  );
  assert.deepEqual(
    days.map((d) => d.dayNumber),
    [16, 17, 18, 19, 20, 21, 22]
  );
  assert.equal(days[3].isToday, true);
  assert.equal(days[2].isPast, true);
  assert.equal(days[4].isFuture, true);
});

test('classifies day adherence status for week strip dots', () => {
  const days = getCurrentWeekDays(new Date(2026, 10, 19, 14, 0, 0));
  const pastDay = days[2];
  const today = days[3];
  const futureDay = days[4];

  assert.equal(
    getDayAdherenceStatus([{ status: 'TOMADO' }], today),
    'complete'
  );
  assert.equal(
    getDayAdherenceStatus([{ status: 'PENDENTE' }], today),
    'pending'
  );
  assert.equal(
    getDayAdherenceStatus([{ status: 'PENDENTE' }], pastDay),
    'missed'
  );
  assert.equal(
    getDayAdherenceStatus([{ status: 'PENDENTE' }], futureDay),
    'future'
  );
  assert.equal(getDayAdherenceStatus([], today), 'empty');
});

test('parses dosage and discreet usage instruction tags cleanly', () => {
  assert.deepEqual(parseDosageAndInstruction('2', 'Oral'), {
    dosage: '2 comprimidos',
    instructionTag: 'Via oral',
  });
  assert.deepEqual(parseDosageAndInstruction('2 comprimidos em jejum', 'Oral'), {
    dosage: '2 comprimidos',
    instructionTag: 'Em jejum',
  });
  assert.deepEqual(
    parseDosageAndInstruction('1 cápsula · após o café', null),
    {
      dosage: '1 cápsula',
      instructionTag: 'Após o café',
    }
  );
});

test('estimates remaining days alert only when stock is low or depleted', () => {
  assert.equal(
    estimateLowStockAlert({
      inventory_remaining_units: 20,
      inventory_alert_threshold: 5,
      units_per_dose: '1',
      scheduling_mode: 'HORARIO_FIXO',
      specific_times: ['08:00:00'],
    }),
    null
  );

  assert.deepEqual(
    estimateLowStockAlert({
      inventory_remaining_units: 6,
      inventory_alert_threshold: 6,
      units_per_dose: '2',
      scheduling_mode: 'HORARIO_FIXO',
      specific_times: ['08:00:00'],
    }),
    { label: 'Restam 3 dias', tone: 'warning' }
  );

  assert.deepEqual(
    estimateLowStockAlert({
      inventory_remaining_units: 0,
      inventory_alert_threshold: 5,
      units_per_dose: '1',
      scheduling_mode: 'HORARIO_FIXO',
      specific_times: ['08:00:00'],
    }),
    { label: 'Estoque esgotado', tone: 'critical' }
  );
});

test('groups times into Manhã, Tarde, Noite shifts', () => {
  assert.equal(getShiftForDate('2026-11-19T08:00:00-03:00'), 'MANHA');
  assert.equal(getShiftForDate('2026-11-19T14:30:00-03:00'), 'TARDE');
  assert.equal(getShiftForDate('2026-11-19T21:00:00-03:00'), 'NOITE');
});
