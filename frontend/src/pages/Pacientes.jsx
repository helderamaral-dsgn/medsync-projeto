import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const Pacientes = () => {
    const [pacientes, setPacientes] = useState([]);
    const [formData, setFormData] = useState({
        nome: '',
        data_nascimento: '',
        cpf: '',
        telefone: '',
        convenio: ''
    });
    const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const carregarPacientes = async () => {
        try {
            const response = await axios.get('http://localhost:3000/pacientes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPacientes(response.data);
        } catch (error) {
            console.error(error);
            if (error.response?.status === 401) navigate('/');
        }
    };

    useEffect(() => {
        if (!token) {
            navigate('/');
        } else {
            carregarPacientes();
        }
    }, [navigate, token]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCadastrar = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:3000/pacientes/cadastrar', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMensagem({ texto: 'Paciente cadastrado com sucesso!', tipo: 'sucesso' });
            setFormData({ nome: '', data_nascimento: '', cpf: '', telefone: '', convenio: '' });
            carregarPacientes(); // Recarrega a tabela automaticamente
            
            // Limpa a mensagem após 3 segundos
            setTimeout(() => setMensagem({ texto: '', tipo: '' }), 3000);
        } catch (error) {
            setMensagem({ 
                texto: error.response?.data?.erro || 'Erro ao cadastrar paciente.', 
                tipo: 'erro' 
            });
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Cabeçalho Simplificado */}
            <header className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/dashboard" className="text-slate-400 hover:text-blue-600 transition-colors">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </Link>
                        <h1 className="text-xl font-bold text-slate-800">Gestão de Pacientes</h1>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                
                {/* Feedback Visual de Sucesso/Erro */}
                {mensagem.texto && (
                    <div className={`p-4 rounded-xl border font-medium text-sm ${
                        mensagem.tipo === 'sucesso' 
                        ? 'bg-green-50 border-green-200 text-green-700' 
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}>
                        {mensagem.texto}
                    </div>
                )}

                {/* Bloco de Cadastro */}
                <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-800 mb-4">Cadastrar Novo Paciente</h2>
                    <form onSubmit={handleCadastrar} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                        <div className="lg:col-span-2">
                            <label className="block text-xs font-medium text-slate-500 mb-1">Nome Completo</label>
                            <input type="text" name="nome" value={formData.nome} onChange={handleInputChange} required
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">CPF</label>
                            <input type="text" name="cpf" value={formData.cpf} onChange={handleInputChange} required placeholder="Apenas números"
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Nascimento</label>
                            <input type="date" name="data_nascimento" value={formData.data_nascimento} onChange={handleInputChange} required
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Convênio</label>
                            <input type="text" name="convenio" value={formData.convenio} onChange={handleInputChange} placeholder="Ex: Unimed"
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                        </div>
                        <div className="lg:col-span-5 flex justify-end mt-2">
                            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors">
                                Salvar Cadastro
                            </button>
                        </div>
                    </form>
                </section>

                {/* Tabela de Listagem */}
                <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-6 border-b border-slate-200">
                        <h2 className="text-lg font-semibold text-slate-800">Pacientes Registrados</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                                    <th className="p-4 font-medium">Nome do Paciente</th>
                                    <th className="p-4 font-medium">CPF</th>
                                    <th className="p-4 font-medium">Convênio</th>
                                    <th className="p-4 font-medium">Nascimento</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {pacientes.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="p-8 text-center text-slate-500">Nenhum paciente cadastrado ainda.</td>
                                    </tr>
                                ) : (
                                    pacientes.map((paciente) => (
                                        <tr key={paciente.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-4 font-medium text-slate-900">{paciente.nome}</td>
                                            <td className="p-4 text-slate-600">{paciente.cpf}</td>
                                            <td className="p-4">
                                                <span className="bg-teal-50 text-teal-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                                                    {paciente.convenio || 'Particular'}
                                                </span>
                                            </td>
                                            <td className="p-4 text-slate-600">{paciente.data_nascimento}</td>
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

export default Pacientes;