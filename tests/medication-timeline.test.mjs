import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Run the pure timeline logic without adding a test runner to the app.
process.env.TZ = 'America/Sao_Paulo';
const source = readFileSync(
  new URL(
    '../src/features/timeline/utils/medicationTimeline.ts',
    import.meta.url
  ),
  'utf8'
);
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    target: ts.ScriptTarget.ES2023,
    module: ts.ModuleKind.ESNext,
  },
});
const moduleUrl = (code) => `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
const timelineModule = moduleUrl(outputText);
const { groupTakenDoses, loadTakenSchedules } = await import(timelineModule);
const reportSource = readFileSync(
  new URL('../src/features/timeline/utils/consultationReport.ts', import.meta.url),
  'utf8'
).replace("'./medicationTimeline'", JSON.stringify(timelineModule));
const { consultationDoses, consultationPeriod } = await import(moduleUrl(
  ts.transpileModule(reportSource, {
    compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext },
  }).outputText
));

const dose = (id, fields = {}) => ({
  id,
  treatment: 'treatment-1',
  status: 'TOMADO',
  scheduled_datetime: '2026-11-04T20:00:00-03:00',
  taken_datetime: '2026-11-04T20:15:00-03:00',
  ...fields,
});

test('consultation report includes today and previous 29 local days, excluding future doses', () => {
  const now = new Date('2026-11-24T12:00:00-03:00');
  assert.deepEqual(consultationPeriod(now), { from: '2026-10-26', to: '2026-11-24' });
  const dates = [
    ['start', '2026-10-26T00:00:00-03:00'],
    ['old', '2026-10-25T23:59:59-03:00'],
    ['today', '2026-11-24T09:00:00-03:00'],
    ['future', '2026-11-24T12:01:00-03:00'],
    ['invalid', 'invalid'],
  ];
  const history = dates.map(([id, scheduled_datetime]) => dose(id, { scheduled_datetime }));
  assert.deepEqual(consultationDoses(history, now).map(({schedule}) => schedule.id), ['today', 'start']);
});

test('only confirmed doses enter the timeline', () => {
  const groups = groupTakenDoses([
    dose('taken'),
    ...['PENDENTE', 'ATRASADO', 'FALHADO'].map((status) =>
      dose(status, { status })
    ),
  ]);
  assert.deepEqual(
    groups.flatMap((group) => group.entries.map((entry) => entry.schedule.id)),
    ['taken']
  );
});

test('uses the local taken day even when scheduled the previous day', () => {
  const groups = groupTakenDoses([
    dose('late', {
      scheduled_datetime: '2026-11-04T23:50:00-03:00',
      taken_datetime: '2026-11-05T03:10:00Z',
    }),
  ]);
  assert.equal(groups[0].day, '2026-11-05');
  assert.equal(groups[0].entries[0].hasTakenTime, true);
});

test('legacy confirmations use the scheduled date and are marked as estimated', () => {
  const groups = groupTakenDoses([dose('legacy', { taken_datetime: null })]);
  assert.equal(groups[0].day, '2026-11-04');
  assert.equal(groups[0].entries[0].hasTakenTime, false);
});

test('orders days and doses newest first and removes duplicate records', () => {
  const earlier = dose('earlier', {
    taken_datetime: '2026-11-04T08:00:00-03:00',
  });
  const later = dose('later');
  const newest = dose('newest', {
    taken_datetime: '2026-11-05T08:00:00-03:00',
  });
  const groups = groupTakenDoses([earlier, later, newest, later]);
  assert.deepEqual(
    groups.map((group) => group.day),
    ['2026-11-05', '2026-11-04']
  );
  assert.deepEqual(
    groups[1].entries.map((entry) => entry.schedule.id),
    ['later', 'earlier']
  );
});

test('date filtering matches actual administration date rather than schedule', () => {
  const record = dose('late', { taken_datetime: '2026-11-05T00:10:00-03:00' });
  assert.equal(groupTakenDoses([record], '2026-11-04').length, 0);
  assert.equal(groupTakenDoses([record], '2026-11-05')[0].entries.length, 1);
});

test('invalid timestamps do not crash the timeline', () => {
  assert.equal(
    groupTakenDoses([
      dose('bad', { scheduled_datetime: 'invalid', taken_datetime: 'invalid' }),
    ]).length,
    0
  );
  assert.equal(
    groupTakenDoses([dose('fallback', { taken_datetime: 'invalid' })])[0]
      .entries[0].hasTakenTime,
    false
  );
});

test('loads all pages with the selected profile and deduplicates results', async () => {
  const calls = [];
  const records = await loadTakenSchedules('profile-2', async (filters) => {
    calls.push(filters);
    return filters.pageUrl
      ? {
          count: 3,
          results: [
            dose('a'),
            dose('b'),
            dose('pending', { status: 'PENDENTE' }),
          ],
          next: null,
        }
      : {
          count: 3,
          results: [dose('a')],
          next: '/treatments/schedules/?page=2',
        };
  });
  assert.deepEqual(
    records.map((record) => record.id),
    ['a', 'b']
  );
  assert.equal(calls.length, 2);
  assert.ok(
    calls.every(
      (filters) =>
        filters.profile_id === 'profile-2' && filters.status === 'TOMADO'
    )
  );
  assert.ok(calls.every((filters) => !filters.from_date && !filters.to_date));
});

test('supports an unpaginated response and an empty history', async () => {
  assert.equal(
    (await loadTakenSchedules('p', async () => [dose('a')])).length,
    1
  );
  assert.deepEqual(await loadTakenSchedules('p', async () => []), []);
});

test('pagination errors propagate instead of showing an incomplete history', async () => {
  await assert.rejects(
    loadTakenSchedules('p', async () => {
      throw new Error('offline');
    }),
    /offline/
  );
  await assert.rejects(
    loadTakenSchedules('p', async () => ({ results: [], next: '?page=2' })),
    /histórico/
  );
});

test('aborts pagination when the query is cancelled', async () => {
  const controller = new AbortController();
  controller.abort();
  let called = false;
  await assert.rejects(
    loadTakenSchedules(
      'p',
      async () => {
        called = true;
        return [];
      },
      controller.signal
    ),
    { name: 'AbortError' }
  );
  assert.equal(called, false);
});
