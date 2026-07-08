import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Agendamentos = () => {
    const [consultas, setConsultas] = useState([]);
    const [formData, setFormData] = useState({
        paciente_id: '',
        medico_id: '',
        data_horario: ''
    });
    const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
    const navigate = useNavigate();
    
    const token = localStorage.getItem('token');
    const papelUsuario = localStorage.getItem('papel'); // Lendo o papel do usuário

    const carregarConsultas = async () => {
        try {
            const response = await axios.get('http://localhost:3000/consultas', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setConsultas(response.data);
        } catch (error) {
            if (error.response?.status === 401) navigate('/');
        }
    };

    useEffect(() => {
        if (!token) {
            navigate('/');
        } else {
            carregarConsultas();
        }
    }, [navigate, token]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAgendar = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/consultas/agendar', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMensagem({ texto: 'Consulta agendada com sucesso!', tipo: 'sucesso' });
            setFormData({ paciente_id: '', medico_id: '', data_horario: '' });
            carregarConsultas();
            setTimeout(() => setMensagem({ texto: '', tipo: '' }), 3000);
        } catch (error) {
            setMensagem({ texto: error.response?.data?.erro || 'Erro ao agendar.', tipo: 'erro' });
        }
    };

    const formatarDataHora = (dataString) => {
        if (!dataString) return '';
        const data = new Date(dataString);
        if (isNaN(data.getTime())) return dataString; 
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }).format(data);
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard" className="text-slate-400 hover:text-purple-600 transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        </Link>
                        <h1 className="text-xl font-bold text-slate-800">
                            {papelUsuario === 'paciente' ? 'Meus Agendamentos' : 'Central de Consultas'}
                        </h1>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {mensagem.texto && (
                    <div className={`p-4 rounded-xl border font-medium text-sm ${mensagem.tipo === 'sucesso' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                        {mensagem.texto}
                    </div>
                )}

                {/* ESCONDE O FORMULÁRIO SE FOR PACIENTE */}
                {papelUsuario !== 'paciente' && (
                    <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4">Marcar Nova Consulta</h2>
                        <form onSubmit={handleAgendar} className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 items-end">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">ID do Paciente</label>
                                <input type="number" name="paciente_id" value={formData.paciente_id} onChange={handleInputChange} required placeholder="Ex: 1" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">ID do Médico</label>
                                <input type="number" name="medico_id" value={formData.medico_id} onChange={handleInputChange} required placeholder="Ex: 2" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none" />
                            </div>
                            <div className="lg:col-span-1">
                                <label className="block text-xs font-medium text-slate-500 mb-1">Data e Horário</label>
                                <input type="datetime-local" name="data_horario" value={formData.data_horario} onChange={handleInputChange} required className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none" />
                            </div>
                            <div className="flex justify-end mt-2 lg:col-span-1">
                                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-6 rounded-lg transition-colors">Agendar</button>
                            </div>
                        </form>
                    </section>
                )}

                <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <h2 className="text-lg font-semibold text-slate-800">
                            {papelUsuario === 'paciente' ? 'Minhas Próximas Consultas' : 'Agenda da Clínica'}
                        </h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                    <th className="p-4 font-medium">Data e Hora</th>
                                    <th className="p-4 font-medium">Paciente</th>
                                    <th className="p-4 font-medium">Médico Responsável</th>
                                    <th className="p-4 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {consultas.length === 0 ? (
                                    <tr><td colSpan="4" className="p-8 text-center text-slate-500">Nenhuma consulta agendada no momento.</td></tr>
                                ) : (
                                    consultas.map((consulta) => (
                                        <tr key={consulta.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-4 text-slate-600 font-medium">{formatarDataHora(consulta.data_horario)}</td>
                                            <td className="p-4 font-medium text-slate-900">{consulta.paciente}</td>
                                            <td className="p-4 text-slate-600">{consulta.medico}</td>
                                            <td className="p-4">
                                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${consulta.status === 'Realizada' ? 'bg-blue-50 text-blue-700' : 'bg-yellow-50 text-yellow-700'}`}>
                                                    {consulta.status || 'Agendada'}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
};

export default Agendamentos;