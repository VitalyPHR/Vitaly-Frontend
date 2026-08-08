import { useTheme } from '../../../hooks/useTheme';

export function ThemeTest() {
  const { mode, setMode, isDark, isElderly } = useTheme();

  return (
    <div className="p-8 bg-[var(--color-surface-bg)] min-h-screen">
      <div className="bg-[var(--color-surface-card)] p-6 rounded-[var(--radius-card)]">
        <h1 className="text-[var(--text-2xl)] text-[var(--color-text-main)]">
          Teste de Tema
        </h1>
        <p className="text-[var(--text-base)] text-[var(--color-text-muted)] mt-2">
          Modo atual: <strong>{mode}</strong>
        </p>
        <p className="text-[var(--text-base)] text-[var(--color-text-muted)]">
          Idoso: {isElderly ? '✅' : '❌'} | Escuro: {isDark ? '✅' : '❌'}
        </p>

        <div className="flex gap-4 mt-6">
          <button
            onClick={() => setMode('PADRAO')}
            className="px-4 py-2 bg-[var(--color-vitaly-primary)] text-white rounded-[var(--radius-button)]"
          >
            Padrão
          </button>
          <button
            onClick={() => setMode('IDOSO')}
            className="px-4 py-2 bg-[var(--color-vitaly-primary)] text-white rounded-[var(--radius-button)]"
          >
            Idoso
          </button>
          <button
            onClick={() => setMode('ESCURO')}
            className="px-4 py-2 bg-[var(--color-vitaly-primary)] text-white rounded-[var(--radius-button)]"
          >
            Escuro
          </button>
        </div>
      </div>
    </div>
  );
}