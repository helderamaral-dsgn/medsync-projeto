import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [erro, setErro] = useState('');
    
    const navigate = useNavigate();

    const fazerLogin = async (e) => {
        e.preventDefault();
        
        try {
            const resposta = await axios.post('http://localhost:3000/usuarios/login', {
                email: email,
                senha: senha
            });

            localStorage.setItem('token', resposta.data.token);
            localStorage.setItem('papel', resposta.data.papel);

            alert('Login feito com sucesso!');
            navigate('/dashboard'); 

        } catch (error) {
            setErro('E-mail ou senha incorretos! Tente novamente.');
        }
    };

    return (
        <div style={{ padding: '50px', maxWidth: '400px', margin: '0 auto', fontFamily: 'sans-serif' }}>
            <h2>Login da Clínica</h2>
            
            {erro && <p style={{ color: 'red', fontWeight: 'bold' }}>{erro}</p>}

            <form onSubmit={fazerLogin} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <input
                    type="email"
                    placeholder="Digite seu e-mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
                <input
                    type="password"
                    placeholder="Digite sua senha"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required
                    style={{ padding: '10px', fontSize: '16px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
                <button type="submit" style={{ padding: '12px', fontSize: '16px', cursor: 'pointer', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>
                    Entrar
                </button>
            </form>
        </div>
    );
}