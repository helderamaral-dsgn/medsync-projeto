const bcryptjs = require('bcryptjs');
const db = require('./src/database/db'); // Conecta ao seu SQLite

async function popularBanco() {
    console.log('🔄 Iniciando a formatação do banco de dados MedSync...');
    
    try {
        const salt = await bcryptjs.genSalt(10);
        
        // Gerando os Hashes de segurança para as senhas
        const hashAdmin = await bcryptjs.hash('admin123', salt);
        const hashAtendente = await bcryptjs.hash('recepcao123', salt);
        const hashMedico = await bcryptjs.hash('medico123', salt);
        const hashPaciente = await bcryptjs.hash('paciente123', salt);

        db.serialize(() => {
            // 1. Limpa as tabelas antigas para evitar conflitos na apresentação
            db.run('DELETE FROM prontuarios');
            db.run('DELETE FROM consultas');
            db.run('DELETE FROM pacientes');
            db.run('DELETE FROM usuarios');

            console.log('🗑️  Dados antigos removidos.');

            // 2. Inserir a Equipe da Clínica (Tabela de Usuários)
            const insertUser = `INSERT INTO usuarios (nome, email, senha, cpf, papel) VALUES (?, ?, ?, ?, ?)`;
            
            // Administrador (Você)
            db.run(insertUser, ['Helder Amaral', 'admin@medsync.com', hashAdmin, '00000000000', 'admin']);
            
            // Atendente
            db.run(insertUser, ['Recepção Central', 'recepcao@medsync.com', hashAtendente, '11111111111', 'atendente']);
            
            // Médico
            db.run(insertUser, ['Dr. Carlos Mendes', 'carlos@medsync.com', hashMedico, '22222222222', 'medico']);
            db.run(insertUser, ['Dra. Ana Souza', 'ana@medsync.com', hashMedico, '55555555555', 'medico']);

            // 3. Inserir Pacientes (Eles precisam ir para a tabela 'pacientes' e 'usuarios')
            const insertPaciente = `INSERT INTO pacientes (nome, data_nascimento, cpf, telefone, convenio) VALUES (?, ?, ?, ?, ?)`;
            
            // Paciente 1: João
            db.run(insertPaciente, ['João Silva', '1990-05-15', '33333333333', '83999990001', 'Unimed'], function() {
                db.run(insertUser, ['João Silva', 'joao@paciente.com', hashPaciente, '33333333333', 'paciente']);
            });

            // Paciente 2: Maria
            db.run(insertPaciente, ['Maria Oliveira', '1985-10-22', '44444444444', '83999990002', 'Particular'], function() {
                db.run(insertUser, ['Maria Oliveira', 'maria@paciente.com', hashPaciente, '44444444444', 'paciente']);
            });
        });

        // Aguarda um instante para o SQLite finalizar as inserções e encerra o script
        setTimeout(() => {
            console.log('✅ Banco de dados populado com sucesso! Pronto para a apresentação.');
            process.exit(0);
        }, 1500);

    } catch (error) {
        console.error('❌ Erro ao popular banco:', error);
    }
}

popularBanco();