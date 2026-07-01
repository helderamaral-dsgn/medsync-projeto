import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Agendamentos() {
    const [pacienteId, setPacienteId] = useState('');
    const [medicoId, setMedicoId] = useState('');
    const [dataHorario, setDataHorario] = useState('');
    
    const [consultas, setConsultas] = useState([]);
    const [mensagem, setMensagem] = useState('');
    
    const navigate = useNavigate();

    const carregarConsultas = async () => {
        const token = localStorage.getItem('token');
        if (!token) return navigate('/');

        try {
            const resposta = await axios.get('http://localhost:3000/consultas', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setConsultas(resposta.data);
        } catch (error) {
            console.error("Erro ao carregar consultas");
        }
    };

    useEffect(() => {
        carregarConsultas();
    }, [navigate]);

    const agendar = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        
        try {
            await axios.post('http://localhost:3000/consultas/agendar', {
                paciente_id: pacienteId,
                medico_id: medicoId,
                data_horario: dataHorario
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMensagem('✅ Consulta agendada com sucesso!');
            setPacienteId(''); setMedicoId(''); setDataHorario('');
            carregarConsultas();
            
        } catch (error) {
            setMensagem('❌ Erro: ' + (error.response?.data?.erro || 'Não foi possível agendar.'));
        }
    };

    return (
        <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Agenda de Consultas</h2>
                <button onClick={() => navigate('/dashboard')} style={{ padding: '10px', cursor: 'pointer' }}>
                    Voltar ao Dashboard
                </button>
            </div>

        
            <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
                <h3>Nova Consulta</h3>
                {mensagem && <p style={{ fontWeight: 'bold', color: mensagem.includes('✅') ? 'green' : 'red' }}>{mensagem}</p>}
                
                <form onSubmit={agendar} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input type="number" placeholder="ID do Paciente (Ex: 1 para João)" value={pacienteId} onChange={(e) => setPacienteId(e.target.value)} required style={{ padding: '8px' }} />
                    <input type="number" placeholder="ID do Médico (Ex: 2 para Dr. Carlos)" value={medicoId} onChange={(e) => setMedicoId(e.target.value)} required style={{ padding: '8px' }} />
                    <input type="text" placeholder="Data e Hora (Ex: 25/10/2026 14:00)" value={dataHorario} onChange={(e) => setDataHorario(e.target.value)} required style={{ padding: '8px' }} />
                    <button type="submit" style={{ padding: '10px', backgroundColor: '#ffc107', color: 'black', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Marcar Consulta</button>
                </form>
            </div>


            <div style={{ marginTop: '40px' }}>
                <h3>Consultas Agendadas</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                    <thead>
                        <tr style={{ backgroundColor: '#343a40', color: 'white', textAlign: 'left' }}>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>ID</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>Paciente</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>Médico</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>Data/Hora</th>
                            <th style={{ padding: '10px', border: '1px solid #ddd' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {consultas.map((consulta) => (
                            <tr key={consulta.id}>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{consulta.id}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{consulta.paciente}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{consulta.medico}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{consulta.data_horario}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd', color: consulta.status === 'Realizada' ? 'green' : 'orange', fontWeight: 'bold' }}>{consulta.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}