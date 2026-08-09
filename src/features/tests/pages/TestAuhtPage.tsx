import { useState } from 'react';
import { authService } from '../../../services/authService';

export function TestAuthPage() {
  const [email, setEmail] = useState('teste@email.com');
  const [password, setPassword] = useState('senha12345678');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);
      setResult(data);
      console.log('✅ Login OK:', data);
    } catch (error: any) {
      console.error('❌ Login error:', error.response?.data || error.message);
      setResult({ error: error.response?.data || error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const data = await authService.register({
        email,
        password1: password,
        password2: password,
        full_name: 'Usuário Teste',
        gender_biologic: 'M',
        date_of_birth: '1990-01-01',
        terms_accepted: true,
        marketing_consent: false,
      });
      setResult(data);
      console.log('✅ Registro OK:', data);
    } catch (error: any) {
      console.error('❌ Registro error:', error.response?.data || error.message);
      setResult({ error: error.response?.data || error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGetProfile = async () => {
    setLoading(true);
    try {
      const data = await authService.getProfile();
      setResult(data);
      console.log('✅ Profile OK:', data);
    } catch (error: any) {
      console.error('❌ Profile error:', error.response?.data || error.message);
      setResult({ error: error.response?.data || error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setResult({ message: 'Logout realizado' });
      console.log('✅ Logout OK');
    } catch (error: any) {
      console.error('❌ Logout error:', error.response?.data || error.message);
      setResult({ error: error.response?.data || error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">Teste de Autenticação</h1>
      
      <div className="space-y-4">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          className="w-full p-2 border rounded"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Senha"
          className="w-full p-2 border rounded"
        />
        
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleLogin}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Login
          </button>
          <button
            onClick={handleRegister}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
          >
            Registrar
          </button>
          <button
            onClick={handleGetProfile}
            disabled={loading}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
          >
            Perfil
          </button>
          <button
            onClick={handleLogout}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50"
          >
            Logout
          </button>
        </div>

        {loading && <p>Carregando...</p>}

        {result && (
          <div className="mt-4 p-4 bg-gray-100 rounded overflow-auto max-h-60">
            <pre className="text-sm">{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}