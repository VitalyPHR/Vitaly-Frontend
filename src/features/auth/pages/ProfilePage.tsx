import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '@/routes/routePaths';
import logoVitaly from '@/assets/logo-vitaly.svg';
import { Icon } from '@/components/Icons';

// --- FUNÇÕES DE MÁSCARA AUTOMÁTICA ---
const maskDate = (value: string) => {
  return value
    .replace(/\D/g, '') // Remove tudo que não for número
    .replace(/(\d{2})(\d)/, '$1/$2') // Adiciona a primeira barra
    .replace(/(\d{2})\/(\d{2})(\d)/, '$1/$2/$3') // Adiciona a segunda barra
    .slice(0, 10); // Limita ao formato DD/MM/AAAA
};

const maskPhone = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, 15); // Limita ao formato (11) 98765-4321
};

const maskCPF = (value: string) => {
  return value
    .replace(/\D/g, '')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')     .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
    .slice(0, 14); // Limita ao formato 000.000.000-00
};

export function ProfilePage() {
  const navigate = useNavigate();
  
  // Estados do perfil
  const [activeTab, setActiveTab] = useState<'info' | 'security' | 'preferences'>('info');
  const [isEditing, setIsEditing] = useState(false);

  // Dados do Usuário / Paciente
  const [profile, setProfile] = useState({
    name: 'Ana Silva',
    cpf: '341.892.108-00',
    birthDate: '14/08/1988',
    bloodType: 'O+',
    email: 'ana.silva@email.com',
    phone: '(11) 98765-4321',
    healthPlan: 'Bradesco Saúde — Especial Top',
    allergies: 'Penicilina, Dipirona',
    chronicConditions: 'Hipertensão Arterial Leve',
    emergencyContactName: 'Carlos Silva',
    emergencyContactRelation: 'Esposo',
    emergencyContactPhone: '(11) 99999-8888',
  });

  // Estado temporário para o formulário de edição
  const [formData, setFormData] = useState(profile);
  
  // Estado para erros de validação
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Alternar Modo de Edição
  const handleToggleEdit = () => {
    if (isEditing) {
      setFormData(profile);
      setErrors({});
      setIsEditing(false);
    } else {
      setFormData(profile);
      setIsEditing(true);
    }
  };

  // Função de Validação do Formulário
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'O nome é obrigatório.';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'O nome deve ter no mínimo 3 caracteres.';
    }

    const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    if (!formData.birthDate.trim()) {
      newErrors.birthDate = 'A data de nascimento é obrigatória.';
    } else if (!dateRegex.test(formData.birthDate)) {
      newErrors.birthDate = 'Informe uma data válida (DD/MM/AAAA).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'O e-mail é obrigatório.';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Informe um e-mail válido.';
    }

    const phoneDigits = formData.phone.replace(/\D/g, '');
    if (!formData.phone.trim()) {
      newErrors.phone = 'O telefone é obrigatório.';
    } else if (phoneDigits.length < 10) {
      newErrors.phone = 'Informe um telefone com DDD válido.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Salvar Alterações
  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (validateForm()) {
      setProfile(formData);
      setIsEditing(false);
      setErrors({});
    }
  };

  // Atualizar campos aplicando as máscaras automáticas
  const handleChange = (field: string, value: string) => {
    let formattedValue = value;

    if (field === 'birthDate') {
      formattedValue = maskDate(value);
    } else if (field === 'phone') {
      formattedValue = maskPhone(value);
    } else if (field === 'cpf') {
      formattedValue = maskCPF(value);
    }

    setFormData(prev => ({ ...prev, [field]: formattedValue }));

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#f8fafc] via-[#f1f7f5] to-[#e6f4f1] text-emerald-950 font-sans overflow-x-hidden pb-16">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 space-y-8">
        
        {/* HEADER VITALY */}
        <header className="flex items-center justify-between p-4 px-6 rounded-full bg-white/80 backdrop-blur-md border border-emerald-900/10 shadow-sm">
          <div className="flex items-center gap-3">
            <img 
              src={logoVitaly} 
              alt="Vitaly" 
              className="h-10 w-auto object-contain cursor-pointer" 
              onClick={() => navigate('/')}
            />
            <span className="hidden md:inline-block text-xs font-medium text-emerald-800/60 border-l border-emerald-900/10 pl-3">
              Perfil do Paciente
            </span>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium">
            <button 
              onClick={() => navigate('/')}
              className="text-emerald-800/80 hover:text-[#0e7168] transition cursor-pointer"
            >
              Dashboard
            </button>
            <button 
              onClick={() => navigate(ROUTE_PATHS.DOCUMENTS || '#')} 
              className="text-emerald-800/80 hover:text-[#0e7168] transition cursor-pointer"
            >
              Prontuários
            </button>
            <span className="text-[#0e7168] font-bold border-b-2 border-[#0e7168] pb-0.5">
              Meu Perfil
            </span>
          </nav>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate(ROUTE_PATHS.EMERGENCY_SOS || '#')}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer shadow-sm"
            >
              <Icon name="heartPulse" />
              <span>SOS Emergência</span>
            </button>
          </div>
        </header>

        {/* HERO / CARTÃO DE PERFIL */}
        <motion.section 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="relative p-6 sm:p-8 rounded-3xl bg-white/80 backdrop-blur-md border border-emerald-900/10 shadow-xl overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-[#0e7168] via-emerald-700 to-teal-800 opacity-90" />

          <div className="relative pt-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">
              <div className="relative">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-emerald-100 border-4 border-white shadow-lg text-[#0e7168] flex items-center justify-center font-extrabold text-3xl sm:text-4xl">
                  {profile.name.charAt(0)}
                </div>
                <span className="absolute bottom-1 right-1 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full shadow-xs" title="Perfil Ativo" />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-100/80 border border-emerald-200/60 text-xs font-bold text-[#0e7168]">
                    <Icon name="heartPulse" />
                    <span>Sangue {profile.bloodType}</span>
                  </div>
                  <span className="text-xs bg-white/80 border border-emerald-900/10 px-2.5 py-0.5 rounded-full font-medium text-emerald-800">
                    CPF: {profile.cpf}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 tracking-tight">
                  {profile.name}
                </h1>
                <p className="text-sm font-medium text-emerald-800/80">
                  {profile.healthPlan}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              {isEditing ? (
                <>
                  <button 
                    onClick={handleSave}
                    className="bg-[#0e7168] text-white hover:bg-[#0a5851] px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition shadow-md shadow-emerald-900/10 flex items-center gap-2 cursor-pointer"
                  >
                    <Icon name="laptopMedical" />
                    <span>Salvar Dados</span>
                  </button>
                  <button 
                    onClick={handleToggleEdit}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-2xl font-semibold text-xs sm:text-sm transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={handleToggleEdit}
                    className="bg-[#0e7168] text-white hover:bg-[#0a5851] px-5 py-2.5 rounded-2xl font-bold text-xs sm:text-sm transition shadow-md shadow-emerald-900/10 flex items-center gap-2 cursor-pointer"
                  >
                    <Icon name="laptopMedical" />
                    <span>Editar Perfil</span>
                  </button>
                  <button 
                    onClick={() => navigate(ROUTE_PATHS.EMERGENCY_PROFILE || '#')}
                    className="bg-white hover:bg-emerald-50 text-[#0e7168] border border-emerald-200 px-4 py-2.5 rounded-2xl font-semibold text-xs sm:text-sm transition shadow-xs flex items-center gap-2 cursor-pointer"
                  >
                    <Icon name="shieldHalved" />
                    <span className="hidden sm:inline">Cartão SOS</span>
                  </button>
                </>
              )}
            </div>

          </div>
        </motion.section>

        {/* ESTATÍSTICAS DE SAÚDE */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div 
            whileHover={{ y: -2 }}
            className="p-5 rounded-2xl bg-white/80 border border-emerald-900/10 shadow-sm flex items-center gap-4"
          >
            <div className="p-3 rounded-xl bg-emerald-50 text-[#0e7168] border border-emerald-100">
              <Icon name="stethoscope" />
            </div>
            <div>
              <span className="text-2xl font-black text-emerald-950">03</span>
              <p className="text-xs font-medium text-emerald-800/70">Medicamentos em Uso</p>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -2 }}
            className="p-5 rounded-2xl bg-white/80 border border-emerald-900/10 shadow-sm flex items-center gap-4"
          >
            <div className="p-3 rounded-xl bg-emerald-50 text-[#0e7168] border border-emerald-100">
              <Icon name="laptopMedical" />
            </div>
            <div>
              <span className="text-2xl font-black text-emerald-950">12</span>
              <p className="text-xs font-medium text-emerald-800/70">Exames Digitalizados</p>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -2 }}
            className="p-5 rounded-2xl bg-white/80 border border-emerald-900/10 shadow-sm flex items-center gap-4"
          >
            <div className="p-3 rounded-xl bg-red-50 text-red-600 border border-red-100">
              <Icon name="shieldHalved" />
            </div>
            <div>
              <span className="text-2xl font-black text-red-600">Ativo</span>
              <p className="text-xs font-medium text-emerald-800/70">Perfil SOS / QR Code</p>
            </div>
          </motion.div>
        </section>

        {/* NAVEGAÇÃO DE ABAS DO CONTEÚDO */}
        <div className="flex border-b border-emerald-900/10 gap-8 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('info')}
            className={`pb-3 transition cursor-pointer ${
              activeTab === 'info'
                ? 'text-[#0e7168] border-b-2 border-[#0e7168] font-bold'
                : 'text-emerald-800/60 hover:text-[#0e7168]'
            }`}
          >
            Dados Pessoais & Saúde
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`pb-3 transition cursor-pointer ${
              activeTab === 'security'
                ? 'text-[#0e7168] border-b-2 border-[#0e7168] font-bold'
                : 'text-emerald-800/60 hover:text-[#0e7168]'
            }`}
          >
            Segurança & Acesso
          </button>
          <button
            onClick={() => setActiveTab('preferences')}
            className={`pb-3 transition cursor-pointer ${
              activeTab === 'preferences'
                ? 'text-[#0e7168] border-b-2 border-[#0e7168] font-bold'
                : 'text-emerald-800/60 hover:text-[#0e7168]'
            }`}
          >
            Lembretes & Assistente IA
          </button>
        </div>

        {/* CONTEÚDO DAS ABAS */}
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'info' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* FORMULÁRIO DE DADOS & EDIÇÃO */}
              <form 
                onSubmit={handleSave} 
                className="lg:col-span-2 p-6 sm:p-8 rounded-3xl bg-white/80 border border-emerald-900/10 shadow-md space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
                    <Icon name="stethoscope" />
                    <span>Informações Pessoais & Contato</span>
                  </h3>
                  {isEditing && (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      Modo de Edição Ativo
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs sm:text-sm">
                  
                  {/* CAMPO: NOME COMPLETO */}
                  <div>
                    <label className="block font-semibold text-emerald-950 mb-1">
                      Nome Completo *
                    </label>
                    <input 
                      type="text" 
                      disabled={!isEditing}
                      value={isEditing ? formData.name : profile.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className={`w-full p-3 rounded-xl bg-emerald-50/50 border transition focus:outline-none ${
                        errors.name 
                          ? 'border-red-500 focus:border-red-600 bg-red-50/20' 
                          : 'border-emerald-900/10 focus:border-[#0e7168]'
                      } text-emerald-950 disabled:opacity-80`}
                    />
                    {errors.name && (
                      <p className="text-red-500 text-xs mt-1 font-medium">{errors.name}</p>
                    )}
                  </div>

                  {/* CAMPO: DATA DE NASCIMENTO (COM MÁSCARA) */}
                  <div>
                    <label className="block font-semibold text-emerald-950 mb-1">
                      Data de Nascimento *
                    </label>
                    <input 
                      type="text" 
                      placeholder="DD/MM/AAAA"
                      maxLength={10}
                      disabled={!isEditing}
                      value={isEditing ? formData.birthDate : profile.birthDate}
                      onChange={(e) => handleChange('birthDate', e.target.value)}
                      className={`w-full p-3 rounded-xl bg-emerald-50/50 border transition focus:outline-none ${
                        errors.birthDate 
                          ? 'border-red-500 focus:border-red-600 bg-red-50/20' 
                          : 'border-emerald-900/10 focus:border-[#0e7168]'
                      } text-emerald-950 disabled:opacity-80`}
                    />
                    {errors.birthDate && (
                      <p className="text-red-500 text-xs mt-1 font-medium">{errors.birthDate}</p>
                    )}
                  </div>

                  {/* CAMPO: E-MAIL */}
                  <div>
                    <label className="block font-semibold text-emerald-950 mb-1">
                      E-mail *
                    </label>
                    <input 
                      type="email" 
                      disabled={!isEditing}
                      value={isEditing ? formData.email : profile.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className={`w-full p-3 rounded-xl bg-emerald-50/50 border transition focus:outline-none ${
                        errors.email 
                          ? 'border-red-500 focus:border-red-600 bg-red-50/20' 
                          : 'border-emerald-900/10 focus:border-[#0e7168]'
                      } text-emerald-950 disabled:opacity-80`}
                    />
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1 font-medium">{errors.email}</p>
                    )}
                  </div>

                  {/* CAMPO: TELEFONE (COM MÁSCARA) */}
                  <div>
                    <label className="block font-semibold text-emerald-950 mb-1">
                      Telefone / WhatsApp *
                    </label>
                    <input 
                      type="text" 
                      placeholder="(11) 98765-4321"
                      maxLength={15}
                      disabled={!isEditing}
                      value={isEditing ? formData.phone : profile.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      className={`w-full p-3 rounded-xl bg-emerald-50/50 border transition focus:outline-none ${
                        errors.phone 
                          ? 'border-red-500 focus:border-red-600 bg-red-50/20' 
                          : 'border-emerald-900/10 focus:border-[#0e7168]'
                      } text-emerald-950 disabled:opacity-80`}
                    />
                    {errors.phone && (
                      <p className="text-red-500 text-xs mt-1 font-medium">{errors.phone}</p>
                    )}
                  </div>

                  {/* CAMPO: TIPO SANGUÍNEO */}
                  <div>
                    <label className="block font-semibold text-emerald-950 mb-1">Tipo Sanguíneo</label>
                    <input 
                      type="text" 
                      disabled={!isEditing}
                      value={isEditing ? formData.bloodType : profile.bloodType}
                      onChange={(e) => handleChange('bloodType', e.target.value)}
                      className="w-full p-3 rounded-xl bg-emerald-50/50 border border-emerald-900/10 focus:outline-[#0e7168] text-emerald-950 disabled:opacity-80"
                    />
                  </div>

                  {/* CAMPO: PLANO DE SAÚDE */}
                  <div>
                    <label className="block font-semibold text-emerald-950 mb-1">Plano de Saúde / Convênio</label>
                    <input 
                      type="text" 
                      disabled={!isEditing}
                      value={isEditing ? formData.healthPlan : profile.healthPlan}
                      onChange={(e) => handleChange('healthPlan', e.target.value)}
                      className="w-full p-3 rounded-xl bg-emerald-50/50 border border-emerald-900/10 focus:outline-[#0e7168] text-emerald-950 disabled:opacity-80"
                    />
                  </div>

                  {/* CAMPO: ALERGIAS */}
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-emerald-950 mb-1">Alergias & Restrições Medicamentosas</label>
                    <input 
                      type="text" 
                      disabled={!isEditing}
                      value={isEditing ? formData.allergies : profile.allergies}
                      onChange={(e) => handleChange('allergies', e.target.value)}
                      className="w-full p-3 rounded-xl bg-red-50/40 border border-red-200/60 focus:outline-red-500 text-red-950 font-medium disabled:opacity-90"
                    />
                  </div>

                  {/* CAMPO: CONDIÇÕES CRÔNICAS */}
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-emerald-950 mb-1">Condições Médicas / Observações</label>
                    <textarea 
                      rows={2}
                      disabled={!isEditing}
                      value={isEditing ? formData.chronicConditions : profile.chronicConditions}
                      onChange={(e) => handleChange('chronicConditions', e.target.value)}
                      className="w-full p-3 rounded-xl bg-emerald-50/50 border border-emerald-900/10 focus:outline-[#0e7168] text-emerald-950 disabled:opacity-80 resize-none"
                    />
                  </div>

                </div>

                {/* BOTÕES DE AÇÃO DO FORMULÁRIO */}
                {isEditing && (
                  <div className="pt-4 border-t border-emerald-900/10 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={handleToggleEdit}
                      className="px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-[#0e7168] hover:bg-[#0a5851] text-white shadow-md transition cursor-pointer"
                    >
                      Salvar Alterações
                    </button>
                  </div>
                )}
              </form>

              {/* Card Lateral: Contato de Emergência */}
              <div className="space-y-6">
                <div className="p-6 rounded-3xl bg-[#0e7168] text-white shadow-xl space-y-4">
                  <div className="inline-flex items-center gap-2 bg-emerald-100/20 px-3 py-1 rounded-full text-xs font-bold text-emerald-100">
                    <Icon name="shieldHalved" />
                    <span>Contato de Emergência</span>
                  </div>
                  <div>
                    <h4 className="text-xl font-bold">{profile.emergencyContactName}</h4>
                    <p className="text-xs text-emerald-100/80">{profile.emergencyContactRelation}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-white/10 border border-white/20 text-sm font-mono font-semibold">
                    {profile.emergencyContactPhone}
                  </div>
                  <p className="text-xs text-emerald-100/80 leading-relaxed">
                    Este contato é exibido na Ficha SOS caso precise de socorro emergencial.
                  </p>
                </div>
              </div>

            </div>
          )}

          {activeTab === 'security' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white/80 border border-emerald-900/10 shadow-md space-y-6 max-w-2xl">
              <h3 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
                <Icon name="shieldHalved" />
                <span>Privacidade & Segurança dos Dados</span>
              </h3>
              <p className="text-xs text-emerald-800/80">
                Seus dados de saúde são criptografados de ponta a ponta e protegidos pela LGPD.
              </p>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                  <div>
                    <strong className="block text-sm text-emerald-950">Autenticação em Duas Etapas (2FA)</strong>
                    <span className="text-xs text-emerald-800/70">Código enviado ao celular ao fazer login.</span>
                  </div>
                  <span className="bg-emerald-100 text-[#0e7168] px-3 py-1 rounded-full text-xs font-bold">Ativado</span>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                  <div>
                    <strong className="block text-sm text-emerald-950">Compartilhamento do Prontuário</strong>
                    <span className="text-xs text-emerald-800/70">Permitir leitura por médicos via QR Code.</span>
                  </div>
                  <button className="text-xs font-bold text-[#0e7168] hover:underline cursor-pointer">Gerenciar</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="p-6 sm:p-8 rounded-3xl bg-white/80 border border-emerald-900/10 shadow-md space-y-6 max-w-2xl">
              <h3 className="text-lg font-bold text-emerald-950 flex items-center gap-2">
                <Icon name="laptopMedical" />
                <span>Lembretes do Tratamento & IA</span>
              </h3>
              <p className="text-xs text-emerald-800/80">
                Ajuste como a assistente Vitaly te avisa sobre doses de remédios e exames.
              </p>

              <div className="space-y-4 text-xs sm:text-sm">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#0e7168] rounded" />
                  <span className="text-emerald-950 font-medium">Receber lembretes de medicamentos via WhatsApp</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#0e7168] rounded" />
                  <span className="text-emerald-950 font-medium">Alertar sobre horários de consultas e renovação de receitas</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4 accent-[#0e7168] rounded" />
                  <span className="text-emerald-950 font-medium">Ativar assistente de IA para resumo simplificado de exames</span>
                </label>
              </div>
            </div>
          )}
        </motion.div>

      </div>
    </main>
  );
}

export default ProfilePage;