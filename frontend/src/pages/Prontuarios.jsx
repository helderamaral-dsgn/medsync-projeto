import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Prontuarios() {
    const [consultaId, setConsultaId] = useState('');
    const [queixa, setQueixa] = useState('');
    const [diagnostico, setDiagnostico] = useState('');
    const [prescricao, setPrescricao] = useState('');
    const [observacoes, setObservacoes] = useState('');
    const [mensagemReg, setMensagemReg] = useState('');

    const [pacienteIdBusca, setPacienteIdBusca] = useState('');
    const [historico, setHistorico] = useState([]);
    const [mensagemHist, setMensagemHist] = useState('');

    const navigate = useNavigate();

    const salvarProntuario = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        
        try {
            await axios.post('http://localhost:3000/prontuarios/registrar', {
                consulta_id: consultaId,
                queixa_principal: queixa,
                diagnostico: diagnostico,
                prescricao: prescricao,
                observacoes: observacoes
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMensagemReg('✅ Prontuário salvo! A consulta foi finalizada.');
            setConsultaId(''); setQueixa(''); setDiagnostico(''); setPrescricao(''); setObservacoes('');
        } catch (error) {
            setMensagemReg('❌ Erro: ' + (error.response?.data?.erro || 'Acesso negado ou consulta já finalizada.'));
        }
    };

    const buscarHistorico = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        
        try {
            const resposta = await axios.get(`http://localhost:3000/prontuarios/paciente/${pacienteIdBusca}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistorico(resposta.data);
            if (resposta.data.length === 0) setMensagemHist('Nenhum registro encontrado para este paciente.');
            else setMensagemHist('');
        } catch (error) {
            setMensagemHist('❌ Erro ao buscar histórico.');
        }
    };

    return (
        <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Área Médica - Prontuários</h2>
                <button onClick={() => navigate('/dashboard')} style={{ padding: '10px', cursor: 'pointer' }}>
                    Voltar ao Dashboard
                </button>
            </div>

            <div style={{ backgroundColor: '#e2f0d9', padding: '20px', borderRadius: '8px', marginTop: '20px' }}>
                <h3>Atender Paciente (Preencher Prontuário)</h3>
                {mensagemReg && <p style={{ fontWeight: 'bold', color: mensagemReg.includes('✅') ? 'green' : 'red' }}>{mensagemReg}</p>}
                
                <form onSubmit={salvarProntuario} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <input type="number" placeholder="ID da Consulta agendada" value={consultaId} onChange={(e) => setConsultaId(e.target.value)} required style={{ padding: '8px' }} />
                    <textarea placeholder="Queixa Principal" value={queixa} onChange={(e) => setQueixa(e.target.value)} required style={{ padding: '8px', height: '60px' }} />
                    <textarea placeholder="Diagnóstico" value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} style={{ padding: '8px', height: '60px' }} />
                    <textarea placeholder="Prescrição (Remédios, exames...)" value={prescricao} onChange={(e) => setPrescricao(e.target.value)} style={{ padding: '8px', height: '60px' }} />
                    <textarea placeholder="Observações extras" value={observacoes} onChange={(e) => setObservacoes(e.target.value)} style={{ padding: '8px', height: '60px' }} />
                    <button type="submit" style={{ padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Salvar Ficha Médica</button>
                </form>
            </div>

            <div style={{ marginTop: '40px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <h3>Ver Histórico do Paciente</h3>
                <form onSubmit={buscarHistorico} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                    <input type="number" placeholder="ID do Paciente" value={pacienteIdBusca} onChange={(e) => setPacienteIdBusca(e.target.value)} required style={{ padding: '8px', flex: 1 }} />
                    <button type="submit" style={{ padding: '8px 15px', backgroundColor: '#17a2b8', color: 'white', border: 'none', cursor: 'pointer' }}>Buscar</button>
                </form>

                {mensagemHist && <p style={{ color: 'red' }}>{mensagemHist}</p>}

                {historico.map((reg, index) => (
                    <div key={index} style={{ borderBottom: '1px solid #ccc', paddingBottom: '15px', marginBottom: '15px' }}>
                        <strong>Data/Hora:</strong> {reg.data_horario} | <strong>Médico:</strong> {reg.medico} <br/>
                        <strong>Queixa:</strong> {reg.queixa_principal} <br/>
                        <strong>Diagnóstico:</strong> {reg.diagnostico} <br/>
                        <strong>Prescrição:</strong> {reg.prescricao}
                    </div>
                ))}
            </div>
        </div>
    );
}