import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            // Requisição conectando ao seu backend Node.js
            const response = await axios.post('http://localhost:3000/usuarios/login', { email, senha });
            
            // Salvando o JWT e o Papel do usuário
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('papel', response.data.papel);
            
            // Redirecionando para o painel principal
            navigate('/dashboard');
        } catch (error) {
            setErro(error.response?.data?.erro || 'Credenciais inválidas. Tente novamente.');
        }
    };

    return (
        // Fundo da tela ocupando 100% da altura, centralizando o card com flexbox
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            
            {/* Card principal com fundo branco, cantos arredondados e sombra suave */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 w-full max-w-md">
                
                {/* Cabeçalho do Card */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-blue-600 mb-2">MedSync</h1>
                    <p className="text-slate-500">Faça login para gerenciar a clínica</p>
                </div>

                {/* Exibição de Erro (só aparece se a variável 'erro' tiver conteúdo) */}
                {erro && (
                    <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center font-medium">
                        {erro}
                    </div>
                )}

                {/* Formulário */}
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            E-mail Profissional
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="exemplo@clinica.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Senha
                        </label>
                        <input
                            type="password"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                            required
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
                    >
                        Acessar Sistema
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;