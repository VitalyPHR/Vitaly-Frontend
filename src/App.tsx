import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full">
          <h1 className="text-3xl font-bold text-teal-600 mb-2">Vitaly Web</h1>
          <p className="text-slate-600 mb-4">
            Plataforma de Prontuário Digital e Saúde Pessoal
          </p>
          <span className="inline-block bg-teal-100 text-teal-800 text-xs px-3 py-1 rounded-full font-semibold">
            Vite + React + Tailwind OK
          </span>
        </div>
      </div>
    </QueryClientProvider>
  );
}

export default App;