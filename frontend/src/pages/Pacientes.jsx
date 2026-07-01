import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Pacientes() {
    const [nome, setNome] = useState('');
    const [dataNascimento, setDataNascimento] = useState('');
    const [cpf, setCpf] = useState('');
    const [telefone, setTelefone] = useState('');
    const [convenio, setConvenio] = useState('');
    
    const [pacientes, setPacientes] = useState([]);
    const [mensagem, setMensagem] = useState('');
    
    const navigate = useNavigate();

    const carregarPacientes = async () => {
        const token = localStorage.getItem('token');
        if (!token) return navigate('/');

        try {
            const resposta = await axios.get('http://localhost:3000/pacientes', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPacientes(resposta.data);
        } catch (error) {
            console.error("Erro ao carregar pacientes");
        }
    };

    useEffect(() => {
        carregarPacientes();
    }, [navigate]);

    const cadastrarPaciente = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        
        try {
            await axios.post('http://localhost:3000/pacientes/cadastrar', {
                nome,
                data_nascimento: dataNascimento,
                cpf,
                telefone,
                convenio
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMensagem('✅ Paciente cadastrado com sucesso!');
            
            setNome(''); setDataNascimento(''); setCpf(''); setTelefone(''); setConvenio('');
            
            carregarPacientes();
        } catch (error) {
            setMensagem('❌ Erro ao cadastrar. O CPF já pode estar registrado.');
        }
    };

    return (
        <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Gestão de Pacientes</h2>
                <button onClick={() => navigate('/dashboard')} style={{ padding: '10px', cursor: 'pointer' }}>
                    Voltar ao Dashboard
                </button>
            </div>

          
            <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
                <h3>Cadastrar Novo Paciente</h3>
                {mensagem && <p style={{ fontWeight: 'bold', color: mensagem.includes('✅') ? 'green' : 'red' }}>{mensagem}</p>}
                
                <form onSubmit={cadastrarPaciente} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input type="text" placeholder="Nome Completo" value={nome} onChange={(e) => setNome(e.target.value)} required style={{ padding: '8px' }} />
                    <input type="text" placeholder="Data de Nascimento (Ex: 15/04/1990)" value={dataNascimento} onChange={(e) => setDataNascimento(e.target.value)} required style={{ padding: '8px' }} />
                    <input type="text" placeholder="CPF (Apenas números)" value={cpf} onChange={(e) => setCpf(e.target.value)} required style={{ padding: '8px' }} />
                    <input type="text" placeholder="Telefone" value={telefone} onChange={(e) => setTelefone(e.target.value)} style={{ padding: '8px' }} />
                    <input type="text" placeholder="Convênio" value={convenio} onChange={(e) => setConvenio(e.target.value)} style={{ padding: '8px' }} />
                    <button type="submit" style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Salvar Paciente</button>
                </form>
            </div>

      
            <div style={{ marginTop: '40px' }}>
                <h3>Pacientes Cadastrados</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#007BFF', color: 'white', textAlign: 'left' }}>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>ID</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>Nome</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>CPF</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>Telefone</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>Convênio</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pacientes.map((paciente) => (
                            <tr key={paciente.id}>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{paciente.id}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{paciente.nome}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{paciente.cpf}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{paciente.telefone}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{paciente.convenio}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}