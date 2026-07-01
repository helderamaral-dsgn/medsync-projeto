import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const [metricas, setMetricas] = useState({ pacientes_cadastrados: 0, medicos_disponiveis: 0, consultas_totais: 0 });
    const [erro, setErro] = useState('');
    
    const navigate = useNavigate();

    useEffect(() => {
        const buscarMetricas = async () => {
            const token = localStorage.getItem('token');
            
            if (!token) {
                navigate('/');
                return;
            }

            try {
                const resposta = await axios.get('http://localhost:3000/dashboard', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                
                setMetricas(resposta.data);
            } catch (error) {
                setErro('Erro ao carregar as métricas. O seu token pode ter expirado.');
                if (error.response && error.response.status === 401) {
                    sair();
                }
            }
        };

        buscarMetricas();
    }, [navigate]);

    const sair = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('papel');
        navigate('/');
    };

    return (
        <div style={{ padding: '30px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2>Painel da Clínica</h2>
              <div>
    {(localStorage.getItem('papel') === 'admin' || localStorage.getItem('papel') === 'recepcionista') && (
        <button onClick={() => navigate('/pacientes')} style={{ padding: '10px 20px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', marginRight: '10px' }}>
            Pacientes
        </button>
    )}

    <button onClick={() => navigate('/agendamentos')} style={{ padding: '10px 20px', backgroundColor: '#ffc107', color: 'black', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', marginRight: '10px' }}>
        Agenda
    </button>

    {(localStorage.getItem('papel') === 'admin' || localStorage.getItem('papel') === 'medico') && (
        <button onClick={() => navigate('/prontuarios')} style={{ padding: '10px 20px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold', marginRight: '10px' }}>
            Prontuários
        </button>
    )}

    <button onClick={sair} style={{ padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
        Sair
    </button>
</div>
</div>

            {erro && <p style={{ color: 'red' }}>{erro}</p>}


            <div style={{ display: 'flex', gap: '20px' }}>
      
                <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', flex: 1, backgroundColor: '#f8f9fa' }}>
                    <h3 style={{ margin: '0 0 10px 0', color: '#555' }}>Pacientes</h3>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, color: '#007BFF' }}>
                        {metricas.pacientes_cadastrados}
                    </p>
                </div>


           
                <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', flex: 1, backgroundColor: '#f8f9fa' }}>
                    <h3 style={{ margin: '0 0 10px 0', color: '#555' }}>Médicos</h3>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, color: '#28a745' }}>
                        {metricas.medicos_disponiveis}
                    </p>
                </div>

           
                <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', textAlign: 'center', flex: 1, backgroundColor: '#f8f9fa' }}>
                    <h3 style={{ margin: '0 0 10px 0', color: '#555' }}>Consultas Totais</h3>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', margin: 0, color: '#17a2b8' }}>
                        {metricas.consultas_totais}
                    </p>
                </div>
            </div>
        </div>
    );
}