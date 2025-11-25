
import React, { useState } from 'react';
import { User, DocumentType } from '../types';
import { Button, Input } from './UI';
import { refineATRDContent } from '../services/geminiService';
import { Save, Sparkles, MapPin, Camera, X, AlertTriangle } from 'lucide-react';

interface ATRDFormProps {
  user: User;
  onSave: (doc: any) => void;
  onCancel: () => void;
  initialNumber?: string;
}

export const ATRDForm: React.FC<ATRDFormProps> = ({ user, onSave, onCancel, initialNumber }) => {
  const [loadingAI, setLoadingAI] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    numeroATRD: initialNumber || `ATRD ${Math.floor(Math.random() * 100)}-${new Date().getFullYear()}`,
    dataEmissao: new Date().toISOString().split('T')[0],
    
    // Solicitante (Agora campo único e livre)
    solicitante: '',
    
    // Técnico (Editável, inicializado com o logado)
    tecnicoNome: user.fullName,
    tecnicoMatricula: user.matricula,
    
    // Endereço
    logradouro: '',
    numero: '',
    bairro: '',
    cidade: 'Mangaratiba - RJ',
    
    // Técnico
    cobrade: '2.4.1.0.0 – Colapso Estrutural', // Default example from PDF
    
    // Campos com IA
    identificacaoOcorrencia: '',
    diagnostico: '', // Corresponde ao "RELATÓRIO" técnico no PDF
    recomendacoes: '', // Solicitado pelo usuário
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRefine = async (section: 'identificacao' | 'diagnostico' | 'recomendacoes') => {
    const currentText = section === 'identificacao' ? formData.identificacaoOcorrencia 
                      : section === 'diagnostico' ? formData.diagnostico 
                      : formData.recomendacoes;

    if (!currentText || currentText.length < 5) {
      alert("Insira um rascunho ou palavras-chave antes de ativar a IA.");
      return;
    }

    setLoadingAI(section);
    try {
      const refined = await refineATRDContent(currentText, section);
      setFormData(prev => ({
        ...prev,
        [section === 'identificacao' ? 'identificacaoOcorrencia' : section === 'diagnostico' ? 'diagnostico' : 'recomendacoes']: refined
      }));
    } catch (e) {
      alert("Erro ao processar IA. Tente novamente.");
    } finally {
      setLoadingAI(null);
    }
  };

  const handleSubmit = () => {
    if (!formData.logradouro || !formData.diagnostico) {
        alert("Preencha os campos obrigatórios (Logradouro e Diagnóstico).");
        return;
    }

    const docPayload = {
      title: `${formData.numeroATRD} - ${formData.logradouro}`,
      type: DocumentType.ATRD,
      location: `${formData.logradouro}, ${formData.numero} - ${formData.bairro}`,
      content: JSON.stringify(formData),
      details: formData.diagnostico
    };
    onSave(docPayload);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <div className="bg-blue-900 text-white p-1 rounded"><AlertTriangle size={18}/></div>
            Análise Técnica de Risco e Danos (ATRD)
            </h2>
            <p className="text-sm text-slate-500">Novo Registro</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={onCancel} className="w-auto">Cancelar</Button>
            <Button variant="primary" onClick={handleSubmit} className="w-auto bg-blue-900 hover:bg-blue-800">
                <Save className="mr-2" size={18} />
                Emitir ATRD
            </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 bg-slate-100">
        <div className="max-w-4xl mx-auto bg-white shadow-sm border border-slate-200 min-h-[1000px]">
           
           {/* Document Header (Visual only to match PDF look) */}
           <div className="border-b-2 border-slate-800 p-6 mb-6">
              <div className="flex justify-between items-center text-xs font-bold border border-slate-800 p-0 mb-4 text-center bg-slate-50">
                 <input 
                    name="numeroATRD"
                    value={formData.numeroATRD}
                    onChange={handleChange}
                    className="flex-1 border-r border-slate-300 p-2 text-center bg-transparent outline-none focus:bg-white focus:text-blue-900"
                 />
                 <span className="flex-1 border-r border-slate-300 uppercase p-2">Mangaratiba {new Date(formData.dataEmissao).toLocaleDateString('pt-BR')}</span>
                 <span className="flex-1 p-2">PÁGINA: 01</span>
              </div>
              <div className="text-center space-y-1">
                 <h1 className="text-lg font-bold text-slate-900 uppercase">Sistema Nacional de Proteção e Defesa Civil</h1>
                 <h2 className="text-lg font-bold text-slate-900 uppercase">Secretaria Municipal de Defesa Civil</h2>
                 <h3 className="text-md font-semibold text-slate-700">Análise Técnica de Risco e Danos - ATRD</h3>
              </div>
           </div>

           <div className="px-8 pb-8 space-y-6">
              
              {/* Solicitante - Editável, Fundo Branco, Letras Pretas */}
              <div>
                 <label className="block text-sm font-bold text-slate-800 uppercase mb-1">Solicitante / Requerente:</label>
                 <input 
                    name="solicitante"
                    value={formData.solicitante}
                    onChange={handleChange}
                    placeholder="Nome do Solicitante ou Nº do Processo"
                    className="w-full bg-white text-black border border-slate-300 rounded p-2 focus:ring-2 focus:ring-blue-900 outline-none font-medium"
                 />
              </div>

              {/* Nome e Matrícula - Editável, Fundo Branco, Letras Pretas */}
              <div>
                 <label className="block text-sm font-bold text-slate-800 uppercase mb-1">Nome e Matrícula (Responsável Técnico):</label>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input 
                       name="tecnicoNome"
                       value={formData.tecnicoNome}
                       onChange={handleChange}
                       placeholder="Nome Completo do Técnico"
                       className="w-full bg-white text-black border border-slate-300 rounded p-2 focus:ring-2 focus:ring-blue-900 outline-none font-medium"
                    />
                    <div className="flex items-center gap-2">
                        <span className="text-slate-600 font-bold whitespace-nowrap">Mat.</span>
                        <input 
                           name="tecnicoMatricula"
                           value={formData.tecnicoMatricula}
                           onChange={handleChange}
                           placeholder="Matrícula"
                           className="w-full bg-white text-black border border-slate-300 rounded p-2 focus:ring-2 focus:ring-blue-900 outline-none font-medium"
                        />
                    </div>
                 </div>
              </div>

              {/* Área / Logradouro */}
              <div>
                 <label className="block text-sm font-bold text-slate-800 uppercase mb-2">Área / Logradouro:</label>
                 <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="md:col-span-3">
                        <Input label="Rua / Logradouro" name="logradouro" value={formData.logradouro} onChange={handleChange} />
                    </div>
                    <Input label="Número" name="numero" value={formData.numero} onChange={handleChange} />
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                    <Input label="Bairro / Distrito" name="bairro" value={formData.bairro} onChange={handleChange} />
                    <Input label="Cidade" name="cidade" value={formData.cidade} onChange={handleChange} />
                 </div>
              </div>

              {/* Codificação */}
              <div>
                 <label className="block text-sm font-bold text-slate-800 uppercase mb-1">Codificação (COBRADE):</label>
                 <input 
                    name="cobrade"
                    value={formData.cobrade}
                    onChange={handleChange}
                    className="w-full border p-2 rounded text-sm text-black bg-white"
                    placeholder="Ex: 2.4.1.0.0 – Colapso Estrutural"
                 />
              </div>

              {/* IDENTIFICAÇÃO DA OCORRÊNCIA (AI) */}
              <div className="pt-4 border-t border-slate-100">
                 <div className="flex justify-between items-end mb-2">
                    <label className="block text-sm font-bold text-slate-800 uppercase">Identificação da Ocorrência:</label>
                    <button 
                        onClick={() => handleRefine('identificacao')}
                        disabled={loadingAI === 'identificacao'}
                        className="text-xs flex items-center text-blue-600 hover:text-blue-800 font-medium"
                    >
                        <Sparkles size={14} className="mr-1" />
                        {loadingAI === 'identificacao' ? 'Refinando...' : 'Refinar com IA'}
                    </button>
                 </div>
                 <textarea 
                    name="identificacaoOcorrencia"
                    value={formData.identificacaoOcorrencia}
                    onChange={handleChange}
                    className="w-full h-24 p-3 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm resize-y bg-white text-black"
                    placeholder="Descreva brevemente: Análise de local referente a danos causados em muro..."
                 />
              </div>

              {/* DIAGNÓSTICO / RELATÓRIO (AI) */}
              <div className="pt-4 border-t border-slate-100">
                 <div className="flex justify-between items-end mb-2">
                    <label className="block text-sm font-bold text-slate-800 uppercase">Diagnóstico / Relatório Técnico:</label>
                    <button 
                        onClick={() => handleRefine('diagnostico')}
                        disabled={loadingAI === 'diagnostico'}
                        className="text-xs flex items-center text-blue-600 hover:text-blue-800 font-medium"
                    >
                        <Sparkles size={14} className="mr-1" />
                        {loadingAI === 'diagnostico' ? 'Refinando...' : 'Gerar Relatório Técnico IA'}
                    </button>
                 </div>
                 <textarea 
                    name="diagnostico"
                    value={formData.diagnostico}
                    onChange={handleChange}
                    className="w-full h-48 p-3 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm resize-y font-serif leading-relaxed bg-white text-black"
                    placeholder="Insira os dados da vistoria: Foi realizada vistoria técnica. Muro apresenta fissuras a 45 graus. Solo saturado. Risco de tombamento..."
                 />
              </div>

              {/* RECOMENDAÇÕES (AI) */}
              <div className="pt-4 border-t border-slate-100">
                 <div className="flex justify-between items-end mb-2">
                    <label className="block text-sm font-bold text-slate-800 uppercase">Recomendações:</label>
                    <button 
                        onClick={() => handleRefine('recomendacoes')}
                        disabled={loadingAI === 'recomendacoes'}
                        className="text-xs flex items-center text-blue-600 hover:text-blue-800 font-medium"
                    >
                        <Sparkles size={14} className="mr-1" />
                        {loadingAI === 'recomendacoes' ? 'Refinando...' : 'Sugerir Recomendações IA'}
                    </button>
                 </div>
                 <textarea 
                    name="recomendacoes"
                    value={formData.recomendacoes}
                    onChange={handleChange}
                    className="w-full h-32 p-3 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none text-sm resize-y bg-white text-black"
                    placeholder="Ex: Interdição imediata. Colocação de lona. Monitoramento pluviométrico."
                 />
              </div>

              {/* Signature Block - Uses Logged In User Data */}
              <div className="mt-12 pt-8 flex justify-end">
                 <div className="text-center w-64">
                    <div className="border-t border-slate-800 pt-2 text-sm font-bold text-slate-900 uppercase">
                        {user.fullName}
                    </div>
                    <div className="text-xs text-slate-600 font-medium">
                        {user.role}
                    </div>
                    <div className="text-xs text-slate-600">
                        Mat. {user.matricula}
                    </div>
                 </div>
              </div>

           </div>
           
           {/* Mock Page 2 for Photos */}
           <div className="border-t-4 border-slate-200 bg-slate-50 p-8 text-center">
              <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">Anexos Fotográficos</h4>
              <div className="grid grid-cols-2 gap-4">
                 {[1, 2, 3, 4].map(i => (
                    <div key={i} className="aspect-[3/4] bg-white border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center text-slate-400">
                       <Camera size={24} className="mb-2" />
                       <span className="text-xs">Foto {i}</span>
                    </div>
                 ))}
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};
