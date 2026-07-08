import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Dashboard = () => {
    const [stats, setStats] = useState({
        pacientes_cadastrados: 0,
        medicos_disponiveis: 0,
        consultas_totais: 0
    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const token = localStorage.getItem('token');
    const papelUsuario = localStorage.getItem('papel');

    useEffect(() => {
        const fetchDashboardData = async () => {
            if (!token) return navigate('/');

            // O paciente não precisa puxar as estatísticas gerais da clínica
            if (papelUsuario === 'paciente') {
                setLoading(false);
                return; 
            }

            try {
                const response = await axios.get('http://localhost:3000/dashboard', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(response.data);
            } catch (error) {
                if (error.response?.status === 401) {
                    localStorage.clear();
                    navigate('/');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate, token, papelUsuario]);

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-slate-600 font-medium text-lg animate-pulse">
                    Carregando painel...
                </div>
            </div>
        );
    }

    // =========================================================================
    // VISÃO EXCLUSIVA DO PACIENTE
    // =========================================================================
    if (papelUsuario === 'paciente') {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl font-bold text-blue-600 tracking-tight">MedSync</span>
                            <span className="bg-green-50 text-green-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                                Área do Paciente
                            </span>
                        </div>
                        <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors py-2 px-3 rounded-lg hover:bg-red-50">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                            Sair do Sistema
                        </button>
                    </div>
                </header>

                <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">Minha Saúde</h2>
                        <p className="text-slate-500 text-sm mt-1">Acompanhe seus agendamentos e o histórico das suas consultas.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Acesso aos Agendamentos do Paciente */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                </div>
                                <h3 className="text-lg font-bold text-slate-800">Meus Agendamentos</h3>
                            </div>
                            <p className="text-sm text-slate-500 mb-6">Visualize as datas, horários e médicos das suas próximas consultas na clínica.</p>
                            <Link to="/agendamentos" className="block text-center w-full py-2.5 bg-purple-50 text-purple-700 font-semibold rounded-lg hover:bg-purple-100 transition-colors">
                                Ver Agenda Médica
                            </Link>
                        </div>

                        {/* Acesso aos Prontuários do Paciente */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                </div>
                                <h3 className="text-lg font-bold text-slate-800">Meus Prontuários</h3>
                            </div>
                            <p className="text-sm text-slate-500 mb-6">Acesse suas prescrições, receitas e diagnósticos registrados pelos médicos.</p>
                            <Link to="/prontuarios" className="block text-center w-full py-2.5 bg-teal-50 text-teal-700 font-semibold rounded-lg hover:bg-teal-100 transition-colors">
                                Ver Histórico Clínico
                            </Link>
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    // =========================================================================
    // VISÃO DA EQUIPE (ADMIN / MÉDICO / ATENDENTE) - LAYOUT ORIGINAL DA IMAGEM
    // =========================================================================
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl font-bold text-blue-600 tracking-tight">MedSync</span>
                        <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                            Painel Administrativo
                        </span>
                    </div>
                    
                    <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors py-2 px-3 rounded-lg hover:bg-red-50">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                        Sair do Sistema
                    </button>
                </div>
            </header>

            <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Olá, seja bem-vindo!</h2>
                    <p className="text-slate-500 text-sm mt-1">Aqui está o resumo geral e os indicadores da clínica para hoje.</p>
                </div>

                {/* Grid de Cards de Métricas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
                        <div className="space-y-1">
                            <span className="text-sm font-medium text-slate-500">Pacientes Cadastrados</span>
                            <h3 className="text-3xl font-bold text-slate-900">{stats.pacientes_cadastrados}</h3>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
                        <div className="space-y-1">
                            <span className="text-sm font-medium text-slate-500">Corpo Médico</span>
                            <h3 className="text-3xl font-bold text-slate-900">{stats.medicos_disponiveis}</h3>
                        </div>
                        <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-xs border border-slate-100 flex items-center justify-between">
                        <div className="space-y-1">
                            <span className="text-sm font-medium text-slate-500">Agendamentos Totais</span>
                            <h3 className="text-3xl font-bold text-slate-900">{stats.consultas_totais}</h3>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                    </div>
                </div>

                {/* Seção de Ações Rápidas */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-slate-900">Ações Rápidas de Gerenciamento</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Link to="/pacientes" className="p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-xs transition-all flex flex-col gap-2 group">
                            <span className="font-semibold text-slate-800 group-hover:text-blue-600">Gerenciar Pacientes</span>
                            <span className="text-xs text-slate-500">Cadastre novas fichas médicas ou visualize o histórico de pacientes.</span>
                        </Link>
                        <Link to="/agendamentos" className="p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-xs transition-all flex flex-col gap-2 group">
                            <span className="font-semibold text-slate-800 group-hover:text-blue-600">Central de Consultas</span>
                            <span className="text-xs text-slate-500">Marque novos horários e evite conflitos de agenda médica.</span>
                        </Link>
                        <Link to="/prontuarios" className="p-5 bg-white border border-slate-200 rounded-xl hover:border-blue-500 hover:shadow-xs transition-all flex flex-col gap-2 group">
                            <span className="font-semibold text-slate-800 group-hover:text-blue-600">Evolução e Prontuários</span>
                            <span className="text-xs text-slate-500">Área exclusiva para médicos registrarem diagnósticos e prescrições.</span>
                        </Link>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;