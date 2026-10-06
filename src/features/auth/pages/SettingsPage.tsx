import React, { useState } from 'react';
import {
  User, Bell, Shield, Users, Globe, Lock, Key, Smartphone,
  Check, Save, Eye, AlertTriangle, Download, Trash2, Mail, Phone, Moon
} from 'lucide-react';
import Header from '@/components/Header';

export default function SettingsPage() {
  // --- NAVEGAÇÃO DE ABAS INTERNAS ---
  const [activeTab, setActiveTab] = useState<'perfil' | 'notificacoes' | 'seguranca' | 'dependentes' | 'preferencias'>('perfil');

  // --- ESTADOS DE SUCESSO / FEEDBACK ---
  const [savedSuccess, setSavedSuccess] = useState(false);

  // --- ESTADOS DOS FORMULÁRIOS ---
  // 1. Perfil
  const [profile, setProfile] = useState({
    name: 'Carlos Eduardo Silva',
    email: 'carlos.silva@email.com',
    phone: '(11) 98765-4321',
    cpf: '123.456.789-00',
    bloodType: 'O+'
  });

  // 2. Notificações
  const [notifications, setNotifications] = useState({
    medicationReminders: true,
    appointmentAlerts: true,
    emailSummary: false,
    smsEmergencyAlerts: true,
    pushSound: true
  });

  // 3. Segurança & Privacidade
  const [security, setSecurity] = useState({
    publicEmergencyQr: true,
    showAllergiesOnQr: true,
    showConditionsOnQr: true,
    twoFactorAuth: false
  });

  // Handler de salvamento
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 bg-white p-4 sm:p-6 rounded-xl border border-slate-200 shadow-sm">
      
      {/* CABEÇALHO */}
      <Header />
        
        {/* MENU LATERAL DE ABAS */}
        <aside className="md:col-span-1 space-y-1">
          {[
            { id: 'perfil', label: 'Meu Perfil', icon: User },
            { id: 'notificacoes', label: 'Notificações', icon: Bell },
            { id: 'seguranca', label: 'Privacidade & QR', icon: Shield },
            { id: 'dependentes', label: 'Dependentes', icon: Users },
            { id: 'preferencias', label: 'Preferências App', icon: Globe }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-bold border-l-4 border-emerald-600'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* CONTEÚDO PRINCIPAL DA ABA SELECIONADA */}
        <main className="md:col-span-3">
          
          {/* ================= ABA 1: MEU PERFIL ================= */}
          {activeTab === 'perfil' && (
            <form onSubmit={handleSave} className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Informações Pessoais</h2>
              
              {/* Foto de Perfil */}
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-emerald-600 text-white text-xl font-bold rounded-full flex items-center justify-center shadow-md">
                  CS
                </div>
                <div>
                  <button type="button" className="px-3 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg">
                    Alterar Foto
                  </button>
                  <p className="text-[11px] text-slate-400 mt-1">PNG ou JPG até 5MB.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">CPF (Inalterável)</label>
                  <input
                    type="text"
                    disabled
                    value={profile.cpf}
                    className="w-full border border-slate-200 bg-slate-50 text-slate-500 rounded-lg p-2.5 text-sm outline-none cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">E-mail de Contato</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      className="w-full pl-9 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Telefone Celular</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      className="w-full pl-9 border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold flex items-center space-x-2 transition shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Alterações</span>
                </button>
              </div>
            </form>
          )}

          {/* ================= ABA 2: NOTIFICAÇÕES ================= */}
          {activeTab === 'notificacoes' && (
            <form onSubmit={handleSave} className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Lembretes & Alertas</h2>

              <div className="space-y-4">
                
                {/* Switch Item */}
                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-slate-800">Lembretes de Medicamentos</p>
                    <p className="text-xs text-slate-500">Notificações no celular nos horários exatos das doses.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.medicationReminders}
                    onChange={(e) => setNotifications({ ...notifications, medicationReminders: e.target.checked })}
                    className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-slate-800">Alertas de Consultas e Exames</p>
                    <p className="text-xs text-slate-500">Avisos 24 horas e 2 horas antes do compromisso médico.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.appointmentAlerts}
                    onChange={(e) => setNotifications({ ...notifications, appointmentAlerts: e.target.checked })}
                    className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-slate-800">Alertas de Emergência via SMS</p>
                    <p className="text-xs text-slate-500">Envio automático de SMS aos contatos se o QR de Emergência for lido.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.smsEmergencyAlerts}
                    onChange={(e) => setNotifications({ ...notifications, smsEmergencyAlerts: e.target.checked })}
                    className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-slate-800">Resumo Semanal por E-mail</p>
                    <p className="text-xs text-slate-500">Relatório da sua adesão de tratamentos e próximos compromissos.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifications.emailSummary}
                    onChange={(e) => setNotifications({ ...notifications, emailSummary: e.target.checked })}
                    className="w-5 h-5 accent-emerald-600 rounded cursor-pointer"
                  />
                </div>

              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold flex items-center space-x-2 transition shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Preferências</span>
                </button>
              </div>
            </form>
          )}

          {/* ================= ABA 3: PRIVACIDADE & SEGURANÇA ================= */}
          {activeTab === 'seguranca' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Ficha de Emergência & Segurança</h2>

              {/* Controles do QR Code de Emergência */}
              <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
                  <Eye className="w-4 h-4 text-emerald-600" />
                  <span>Privacidade da Página Pública (QR Code)</span>
                </div>
                <p className="text-xs text-slate-600">
                  Configure o que os socorristas poderão visualizar ao escanear o seu QR Code sem login.
                </p>

                <div className="space-y-2 pt-2">
                  <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={security.publicEmergencyQr}
                      onChange={(e) => setSecurity({ ...security, publicEmergencyQr: e.target.checked })}
                      className="accent-emerald-600 rounded"
                    />
                    <span>Manter Cartão de Emergência Público Ativo</span>
                  </label>

                  <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={security.showAllergiesOnQr}
                      onChange={(e) => setSecurity({ ...security, showAllergiesOnQr: e.target.checked })}
                      className="accent-emerald-600 rounded"
                    />
                    <span>Exibir Alergias Registradas na tela de socorro</span>
                  </label>

                  <label className="flex items-center space-x-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={security.showConditionsOnQr}
                      onChange={(e) => setSecurity({ ...security, showConditionsOnQr: e.target.checked })}
                      className="accent-emerald-600 rounded"
                    />
                    <span>Exibir Condições Crônicas (Ex: Hipertensão, Diabetes)</span>
                  </label>
                </div>
              </div>

              {/* Alterar Senha */}
              <div className="space-y-4 pt-2">
                <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-slate-500" /> Alterar Senha
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="password"
                    placeholder="Senha Atual"
                    className="border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <input
                    type="password"
                    placeholder="Nova Senha"
                    className="border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <input
                    type="password"
                    placeholder="Confirmar Nova Senha"
                    className="border border-slate-300 rounded-lg p-2 text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Autenticação em Duas Etapas (2FA) */}
              <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">Autenticação em Duas Etapas (2FA)</p>
                    <p className="text-xs text-slate-500">Adicione uma camada extra de proteção via código SMS ou app autenticador.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSecurity({ ...security, twoFactorAuth: !security.twoFactorAuth })}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                    security.twoFactorAuth
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  {security.twoFactorAuth ? 'Ativado' : 'Ativar 2FA'}
                </button>
              </div>

            </div>
          )}

          {/* ================= ABA 4: DEPENDENTES ================= */}
          {activeTab === 'dependentes' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h2 className="text-lg font-bold text-slate-900">Dependentes e Acessos Compartilhados</h2>
                <button className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1">
                  <span>+ Convidar Membro</span>
                </button>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 border border-slate-200 rounded-xl flex items-center justify-between bg-white">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-emerald-100 text-emerald-800 font-bold rounded-full flex items-center justify-center text-sm">
                      AS
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Ana Sofia Silva</p>
                      <p className="text-xs text-slate-500">Dependente Direta • Filha (Menor de Idade)</p>
                    </div>
                  </div>
                  <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold px-2.5 py-1 rounded-full">
                    Acesso Total
                  </span>
                </div>

                <div className="p-3.5 border border-slate-200 rounded-xl flex items-center justify-between bg-white">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-slate-100 text-slate-700 font-bold rounded-full flex items-center justify-center text-sm">
                      MS
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">Maria Silva</p>
                      <p className="text-xs text-slate-500">Esposa • Contato de Emergência Autorizado</p>
                    </div>
                  </div>
                  <button className="text-xs text-slate-500 hover:text-red-600 p-1">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ================= ABA 5: PREFERÊNCIAS DO APP ================= */}
          {activeTab === 'preferencias' && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">Preferências do Sistema & Dados (LGPD)</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Idioma da Interface</label>
                  <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="en-US">English (US)</option>
                    <option value="es">Español</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Fuso Horário</label>
                  <select className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500 outline-none">
                    <option value="America/Sao_Paulo">Horário de Brasília (GMT-3)</option>
                    <option value="America/Manaus">Horário de Manaus (GMT-4)</option>
                  </select>
                </div>
              </div>

              {/* Exportação de Dados */}
              <div className="p-4 border border-slate-200 bg-slate-50 rounded-xl space-y-2">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-emerald-600" /> Exportação de Prontuário Pessoal (LGPD)
                </h3>
                <p className="text-xs text-slate-500">
                  Baixe uma cópia completa de todos os seus dados médicos, medicamentos e histórico de consultas em formato PDF ou JSON.
                </p>
                <button
                  type="button"
                  onClick={() => alert("Gerando arquivo de exportação em segundo plano...")}
                  className="mt-2 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg flex items-center space-x-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Meus Dados (.PDF)</span>
                </button>
              </div>

              {/* Exclusão de Conta */}
              <div className="p-4 border border-red-200 bg-red-50/40 rounded-xl space-y-2">
                <h3 className="text-sm font-bold text-red-800 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-red-600" /> Zona de Perigo
                </h3>
                <p className="text-xs text-slate-600">
                  Ao excluir sua conta, todos os seus dados de prontuário, medicamentos e histórico serão removidos permanentemente.
                </p>
                <button
                  type="button"
                  onClick={() => confirm("Tem certeza de que deseja solicitar a exclusão definitiva?")}
                  className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg"
                >
                  Excluir Conta Vitaly
                </button>
              </div>

            </div>
          )}

        </main>
      </div>

   
  );
}