import React, { useState } from 'react';
import { User, DocumentType } from '../types';
import { Button, Input, Select } from './UI';
import { generateDocumentDraft } from '../services/geminiService';
import { FileText, MapPin, Sparkles, Save, X } from 'lucide-react';

interface DocumentEditorProps {
  user: User;
  onSave: (doc: any) => void;
  onCancel: () => void;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({ user, onSave, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    type: DocumentType.VISTORIA,
    location: '',
    details: '',
  });
  const [generatedContent, setGeneratedContent] = useState('');

  const handleGenerate = async () => {
    if (!formData.details || !formData.location) {
      alert("Por favor, preencha o local e os detalhes para gerar o documento.");
      return;
    }

    setLoading(true);
    try {
      const content = await generateDocumentDraft({
        type: formData.type,
        location: formData.location,
        details: formData.details,
        authorName: user.fullName,
        role: user.role,
      });
      setGeneratedContent(content);
    } catch (error) {
      alert("Erro ao gerar documento. Verifique sua conexão ou tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDocument = () => {
     onSave({
        ...formData,
        content: generatedContent || formData.details, // Fallback if no AI gen
        createdAt: new Date().toISOString(),
     });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col h-full overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <FileText className="text-orange-600" size={24} />
            Novo Documento
            </h2>
            <p className="text-sm text-slate-500">Preencha os dados e utilize a IA para redigir.</p>
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Inputs */}
        <div className="space-y-4">
          <Input 
            label="Título do Documento" 
            placeholder="Ex: Vistoria Técnica em Encosta - Ibicuí"
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <Select
                label="Tipo de Documento"
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value as DocumentType})}
                options={Object.values(DocumentType).map(t => ({ value: t, label: t }))}
             />
             <Input 
                label="Localização / Endereço" 
                placeholder="Rua, Bairro, Referência"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
             />
          </div>

          <div className="flex flex-col h-64">
             <label className="block text-sm font-medium text-slate-700 mb-1">
                Observações / Dados Brutos
             </label>
             <textarea
                className="flex-1 p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none resize-none text-sm"
                placeholder="Descreva aqui o que foi observado: rachaduras na estrutura, deslizamento de terra de aproximadamente 10m³, risco iminente, necessidade de evacuação..."
                value={formData.details}
                onChange={e => setFormData({...formData, details: e.target.value})}
             />
             <p className="text-xs text-slate-400 mt-1 text-right">Mínimo de detalhes para uma boa geração.</p>
          </div>

          <Button 
            onClick={handleGenerate} 
            isLoading={loading}
            className="mt-2"
          >
            <Sparkles className="mr-2" size={18} />
            Gerar Minuta com IA
          </Button>
        </div>

        {/* Right Column: Preview */}
        <div className="bg-slate-50 rounded-lg border border-slate-200 p-6 flex flex-col h-full">
           <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-slate-700">Pré-visualização do Documento</h3>
                {generatedContent && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">Gerado por IA</span>}
           </div>
           
           <div className="flex-1 bg-white border border-slate-200 rounded shadow-sm p-8 overflow-y-auto font-serif text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
              {generatedContent ? generatedContent : (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
                    <FileText size={48} className="mb-2" />
                    <p>O documento gerado aparecerá aqui.</p>
                </div>
              )}
           </div>

           <div className="mt-4 pt-4 border-t border-slate-200 flex justify-end gap-3">
              <Button variant="outline" onClick={onCancel} className="w-auto">Cancelar</Button>
              <Button 
                variant="primary" 
                onClick={handleSaveDocument} 
                disabled={!formData.title || !generatedContent}
                className="w-auto bg-green-600 hover:bg-green-700"
              >
                <Save className="mr-2" size={18} />
                Emitir Documento
              </Button>
           </div>
        </div>
      </div>
    </div>
  );
};