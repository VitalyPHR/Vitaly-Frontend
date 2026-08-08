import { useExampleQuery } from "../../../hooks/useExampleQuery";

export function TestPage() {
  const { data, isLoading, error } = useExampleQuery();

  if (isLoading) return <div>Carregando...</div>;
  if (error) return <div>Erro: {error.message}</div>;

  return (
    <div>
      <h1>Teste React Query</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}