
import React, { useState } from 'react';
import { User, DocumentType } from '../types';
import { Button, Input, Select } from './UI';
import { refineOccurrenceReport } from '../services/geminiService';
import { Save, X, Sparkles, Camera, MapPin, Phone, Calendar, User as UserIcon } from 'lucide-react';

interface OccurrenceFormProps {
  user: User;
  onSave: (doc: any) => void;
  onCancel: () => void;
  initialNumber?: string;
}

export const OccurrenceForm: React.FC<OccurrenceFormProps> = ({ user, onSave, onCancel, initialNumber }) => {
  const [loadingAI, setLoadingAI] = useState(false);
  
  // State structure mimics the PDF fields
  const [formData, setFormData] = useState({
    registroNo: initialNumber || `${Math.floor(Math.random() * 1000).toString().padStart(4, '0')}/${new Date().getFullYear()}`,
    dataSolicitacao: new Date().toISOString().split('T')[0],
    horaSolicitacao: '08:00',
    monitorOperacional: '',
    recebidoVia: '199',
    
    // Solicitante
    solicitante: '',
    telefone: '',
    endereco: '',
    bairro: '',
    pontoReferencia: '',
    protocoloIarah: '',
    coordenadasUTM: '',
    publicoPrivado: 'Publico',
    
    // Atividade
    tipoAtividade: 'ARV 02 - PODA DE ÁRVORE',
    descricaoAtendimento: '',
    
    // Ocorrência
    dataAtividade: new Date().toISOString().split('T')[0],
    horaAtividade: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    ocorrenciaChuva: 'Nao',
    
    // Equipe
    coordenadorDia: '',
    alaDia: 'EQUIPE 1 (ALFA)',
    responsavelAtividade: user.fullName,
    equipeNomes: '', // "DAMIÃO / NATAN..."
    
    // Relato (Target for AI)
    relatoSucinto: '',
    
    // Rodapé
    encaminhadoPara: '',
    observacoes: '',
    status: 'Em Análise',
    classificacaoRisco: 'R2 - MEDIO'
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEnhanceRelato = async () => {
    if (!formData.relatoSucinto || formData.relatoSucinto.length < 5) {
      alert("Digite pelo menos algumas palavras chaves no relato para a IA trabalhar.");
      return;
    }

    setLoadingAI(true);
    try {
      const refinedText = await refineOccurrenceReport(formData.relatoSucinto, formData.tipoAtividade);
      setFormData(prev => ({ ...prev, relatoSucinto: refinedText }));
    } catch (error) {
      alert("Erro ao melhorar o texto. Tente novamente.");
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = () => {
    // Format generic document object from specific RO data
    const docPayload = {
      title: `R.O. Nº ${formData.registroNo} - ${formData.tipoAtividade}`,
      type: DocumentType.OCORRENCIA,
      location: `${formData.endereco} - ${formData.bairro}`,
      content: JSON.stringify(formData), // Storing structured data as string for this demo
      details: formData.relatoSucinto
    };
    onSave(docPayload);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <div className="bg-orange-600 text-white p-1 rounded">R.O.</div>
            Registro de Ocorrência - {new Date().getFullYear()}
            </h2>
            <p className="text-sm text-slate-500">Nº Registro: <span className="font-mono font-bold text-slate-900">{formData.registroNo}</span></p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={onCancel} className="w-auto">Cancelar</Button>
            <Button variant="primary" onClick={handleSubmit} className="w-auto bg-green-700 hover:bg-green-800">
                <Save className="mr-2" size={18} />
                Salvar R.O.
            </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 bg-slate-100">
        <div className="max-w-5xl mx-auto space-y-6">
            
            {/* Section 1: Header Data */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Dados Iniciais</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Input label="Data Solicitação" type="date" name="dataSolicitacao" value={formData.dataSolicitacao} onChange={handleChange} />
                    <Input label="Hora" type="time" name="horaSolicitacao" value={formData.horaSolicitacao} onChange={handleChange} />
                    <Input label="Monitor Operacional" name="monitorOperacional" value={formData.monitorOperacional} onChange={handleChange} placeholder="Nome do monitor" />
                    <Select label="Recebido Via" name="recebidoVia" value={formData.recebidoVia} onChange={handleChange} options={[{value: '199', label: '199'}, {value: 'WhatsApp', label: 'WhatsApp'}, {value: 'Presencial', label: 'Presencial'}]} />
                </div>
            </div>

            {/* Section 2: Requester & Location */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Solicitante e Localização</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Input label="Solicitante / Requerente" name="solicitante" value={formData.solicitante} onChange={handleChange} />
                    <Input label="Telefone de Contato" name="telefone" value={formData.telefone} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="md:col-span-2">
                        <Input label="Endereço" name="endereco" value={formData.endereco} onChange={handleChange} />
                    </div>
                    <Input label="Distrito / Bairro" name="bairro" value={formData.bairro} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input label="Ponto de Referência" name="pontoReferencia" value={formData.pontoReferencia} onChange={handleChange} />
                    <Input label="Protocolo IARAH" name="protocoloIarah" value={formData.protocoloIarah} onChange={handleChange} />
                    <Select label="Público / Privado" name="publicoPrivado" value={formData.publicoPrivado} onChange={handleChange} options={[{value: 'Publico', label: 'Público'}, {value: 'Privado', label: 'Privado'}]} />
                </div>
            </div>

            {/* Section 3: Activity Type */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Classificação da Ocorrência</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Input label="Tipo de Atividade (Cód)" name="tipoAtividade" value={formData.tipoAtividade} onChange={handleChange} placeholder="Ex: ARV 02 - Poda" />
                    <Input label="Descrição do Atendimento" name="descricaoAtendimento" value={formData.descricaoAtendimento} onChange={handleChange} placeholder="Ex: Poda de vegetal médio porte" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input label="Data Atividade" type="date" name="dataAtividade" value={formData.dataAtividade} onChange={handleChange} />
                    <Input label="Hora Atividade" type="time" name="horaAtividade" value={formData.horaAtividade} onChange={handleChange} />
                    <Select label="Ocorrência de Chuva?" name="ocorrenciaChuva" value={formData.ocorrenciaChuva} onChange={handleChange} options={[{value: 'Nao', label: 'Não'}, {value: 'Sim', label: 'Sim'}]} />
                </div>
            </div>

            {/* Section 4: Team */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Equipe Envolvida</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Input label="Coordenador do Dia" name="coordenadorDia" value={formData.coordenadorDia} onChange={handleChange} />
                    <Input label="Ala do Dia" name="alaDia" value={formData.alaDia} onChange={handleChange} />
                </div>
                <div className="grid grid-cols-1 gap-4">
                     <Input label="Responsável Pela Atividade" name="responsavelAtividade" value={formData.responsavelAtividade} onChange={handleChange} disabled />
                     <Input label="Equipe na Atividade (Separar por barra /)" name="equipeNomes" value={formData.equipeNomes} onChange={handleChange} placeholder="Ex: DAMIÃO / NATAN / ALESSANDRO" />
                </div>
            </div>

            {/* Section 5: RELATO SUCINTO (AI POWERED) */}
            <div className="bg-blue-50 p-6 rounded-lg shadow-sm border border-blue-200 ring-1 ring-blue-100">
                <div className="flex justify-between items-center mb-4 border-b border-blue-200 pb-2">
                    <h3 className="text-sm font-bold text-blue-800 uppercase tracking-wider">Relato Sucinto (IA)</h3>
                    <button 
                        onClick={handleEnhanceRelato}
                        disabled={loadingAI}
                        className="flex items-center text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                    >
                        {loadingAI ? (
                            <span className="animate-pulse">Gerando...</span>
                        ) : (
                            <>
                                <Sparkles size={14} className="mr-1" />
                                Melhorar Texto com IA
                            </>
                        )}
                    </button>
                </div>
                
                <p className="text-xs text-blue-600 mb-2">
                    Descreva o que aconteceu de forma simples e clique em "Melhorar Texto" para formatar como relatório técnico oficial.
                </p>
                
                <textarea
                    name="relatoSucinto"
                    value={formData.relatoSucinto}
                    onChange={handleChange}
                    className="w-full h-40 p-4 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-sm bg-white text-slate-800 shadow-inner"
                    placeholder="Ex: A equipe foi no local. Tinha uma árvore caindo. A gente cortou os galhos e tirou o risco. Os moradores ficaram seguros."
                />
            </div>

            {/* Section 6: Footer & Photos Placeholder */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b pb-2">Finalização</h3>
                
                <div className="mb-6 p-4 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors cursor-pointer">
                    <Camera size={32} className="mb-2" />
                    <span className="text-sm">Clique para anexar Registros Fotográficos (Mock)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Encaminhado Para" name="encaminhadoPara" value={formData.encaminhadoPara} onChange={handleChange} />
                    <Select 
                        label="Classificação de Risco" 
                        name="classificacaoRisco" 
                        value={formData.classificacaoRisco} 
                        onChange={handleChange} 
                        options={[
                            {value: 'R1 - BAIXO', label: 'R1 - Baixo'}, 
                            {value: 'R2 - MEDIO', label: 'R2 - Médio'},
                            {value: 'R3 - ALTO', label: 'R3 - Alto'},
                            {value: 'R4 - MUITO ALTO', label: 'R4 - Muito Alto'}
                        ]} 
                    />
                </div>
                <div className="mt-4">
                     <label className="block text-sm font-medium text-slate-700 mb-1">Observações / Recomendações</label>
                     <textarea 
                        name="observacoes" 
                        value={formData.observacoes} 
                        onChange={handleChange}
                        className="w-full h-20 px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none resize-none"
                     />
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};
