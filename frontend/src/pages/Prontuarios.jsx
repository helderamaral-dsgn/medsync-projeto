import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Prontuarios = () => {
    const [formData, setFormData] = useState({ consulta_id: '', queixa_principal: '', diagnostico: '', prescricao: '', observacoes: '' });
    const [pacienteBuscaId, setPacienteBuscaId] = useState('');
    const [historico, setHistorico] = useState([]);
    const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
    const [carregandoMeus, setCarregandoMeus] = useState(false);
    
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const papelUsuario = localStorage.getItem('papel');

    // Se o usuário for paciente, busca automaticamente os prontuários dele
    useEffect(() => {
        if (!token) {
            navigate('/');
            return;
        }

        if (papelUsuario === 'paciente') {
            setCarregandoMeus(true);
            axios.get('http://localhost:3000/prontuarios/meus', {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then(response => {
                setHistorico(response.data);
                if (response.data.length === 0) setMensagem({ texto: 'Você ainda não possui laudos registrados.', tipo: 'aviso' });
            })
            .catch(() => setMensagem({ texto: 'Erro ao carregar seu histórico clínico.', tipo: 'erro' }))
            .finally(() => setCarregandoMeus(false));
        }
    }, [navigate, token, papelUsuario]);

    const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleRegistrar = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/prontuarios/registrar', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMensagem({ texto: 'Prontuário salvo com sucesso!', tipo: 'sucesso' });
            setFormData({ consulta_id: '', queixa_principal: '', diagnostico: '', prescricao: '', observacoes: '' });
            setTimeout(() => setMensagem({ texto: '', tipo: '' }), 4000);
        } catch (error) {
            setMensagem({ texto: error.response?.data?.erro || 'Erro ao registrar prontuário.', tipo: 'erro' });
        }
    };

    const buscarHistorico = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.get(`http://localhost:3000/prontuarios/paciente/${pacienteBuscaId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistorico(response.data);
            if (response.data.length === 0) setMensagem({ texto: 'Nenhum histórico encontrado para este paciente.', tipo: 'aviso' });
        } catch (error) {
            setMensagem({ texto: 'Erro ao buscar o histórico.', tipo: 'erro' });
        }
    };

    const formatarData = (dataString) => {
        if (!dataString) return '';
        const data = new Date(dataString);
        return isNaN(data.getTime()) ? dataString : new Intl.DateTimeFormat('pt-BR').format(data);
    };

    return (
        <div className="min-h-screen bg-slate-50 pb-12">
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard" className="text-slate-400 hover:text-teal-600 transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        </Link>
                        <h1 className="text-xl font-bold text-slate-800">
                            {papelUsuario === 'paciente' ? 'Meus Prontuários' : 'Evolução e Prontuários'}
                        </h1>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {mensagem.texto && (
                    <div className={`p-4 rounded-xl border font-medium text-sm ${mensagem.tipo === 'sucesso' ? 'bg-green-50 border-green-200 text-green-700' : mensagem.tipo === 'aviso' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
                        {mensagem.texto}
                    </div>
                )}

                {papelUsuario === 'paciente' ? (
                    /* ========================================================= */
                    /* VISÃO ISOLADA DO PACIENTE (Apenas o histórico em tela cheia) */
                    /* ========================================================= */
                    <div className="max-w-4xl mx-auto space-y-4">
                        {carregandoMeus ? (
                            <p className="text-center text-slate-500 p-8">Buscando seus laudos médicos...</p>
                        ) : historico.length > 0 ? (
                            historico.map((registro, index) => (
                                <div key={index} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
                                    <div className="absolute top-0 left-0 w-2 h-full bg-teal-500"></div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <p className="text-sm text-slate-500 font-medium">Data do Atendimento</p>
                                            <p className="font-bold text-slate-800 text-lg">{formatarData(registro.data_horario)}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-slate-500 font-medium">Médico Responsável</p>
                                            <p className="font-bold text-slate-700">{registro.medico}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-3 mt-4 pt-4 border-t border-slate-100 text-sm md:text-base bg-slate-50 p-4 rounded-xl">
                                        <p><span className="font-semibold text-slate-900 block mb-1">Queixa Principal:</span> {registro.queixa_principal}</p>
                                        <p><span className="font-semibold text-slate-900 block mb-1">Diagnóstico Clínico:</span> {registro.diagnostico}</p>
                                        <p><span className="font-semibold text-slate-900 block mb-1">Prescrição Médica (Receita):</span> {registro.prescricao}</p>
                                        {registro.observacoes && (
                                            <p><span className="font-semibold text-slate-900 block mb-1">Observações:</span> {registro.observacoes}</p>
                                        )}
                                    </div>
                                </div>
                            ))
                        ) : null}
                    </div>
                ) : (
                    /* ========================================================= */
                    /* VISÃO ORIGINAL DO MÉDICO / ADMIN / ATENDENTE */
                    /* ========================================================= */
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                <h2 className="text-lg font-semibold text-slate-800 mb-2">Registrar Atendimento</h2>
                                <p className="text-sm text-slate-500 mb-6">Preencha os dados clínicos para finalizar uma consulta.</p>
                                
                                {papelUsuario !== 'medico' && papelUsuario !== 'admin' ? (
                                    <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center">
                                        <h3 className="font-medium text-slate-900">Acesso Bloqueado</h3>
                                        <p className="text-sm text-slate-500 mt-1">Apenas usuários com perfil de médico podem registrar prontuários.</p>
                                    </div>
                                ) : (
                                    <form onSubmit={handleRegistrar} className="space-y-4">
                                        <div><label className="block text-xs font-medium text-slate-500 mb-1">ID da Consulta</label>
                                        <input type="number" name="consulta_id" value={formData.consulta_id} onChange={handleInputChange} required className="w-full md:w-1/3 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500" /></div>
                                        <div><label className="block text-xs font-medium text-slate-500 mb-1">Queixa Principal</label>
                                        <input type="text" name="queixa_principal" value={formData.queixa_principal} onChange={handleInputChange} required className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500" /></div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div><label className="block text-xs font-medium text-slate-500 mb-1">Diagnóstico (CID)</label>
                                            <textarea name="diagnostico" value={formData.diagnostico} onChange={handleInputChange} rows="3" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"></textarea></div>
                                            <div><label className="block text-xs font-medium text-slate-500 mb-1">Prescrição Médica</label>
                                            <textarea name="prescricao" value={formData.prescricao} onChange={handleInputChange} rows="3" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"></textarea></div>
                                        </div>
                                        <div><label className="block text-xs font-medium text-slate-500 mb-1">Observações Adicionais</label>
                                        <textarea name="observacoes" value={formData.observacoes} onChange={handleInputChange} rows="2" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"></textarea></div>
                                        <div className="flex justify-end pt-2"><button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white font-medium py-2.5 px-6 rounded-lg transition-colors">Salvar Prontuário</button></div>
                                    </form>
                                )}
                            </section>
                        </div>
                        <div className="space-y-6">
                            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                                <h2 className="text-lg font-semibold text-slate-800 mb-4">Consultar Histórico</h2>
                                <form onSubmit={buscarHistorico} className="flex gap-2">
                                    <input type="number" value={pacienteBuscaId} onChange={(e) => setPacienteBuscaId(e.target.value)} required placeholder="ID do Paciente" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                                    <button type="submit" className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg transition-colors">Buscar</button>
                                </form>
                            </section>
                            {historico.length > 0 && (
                                <div className="space-y-4">
                                    {historico.map((registro, index) => (
                                        <div key={index} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm relative">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-teal-500"></div>
                                            <p className="font-semibold text-slate-800 text-sm mb-2">{formatarData(registro.data_horario)} - Dr. {registro.medico}</p>
                                            <div className="text-xs space-y-1 text-slate-700">
                                                <p><span className="font-medium">Diagnóstico:</span> {registro.diagnostico}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Prontuarios;