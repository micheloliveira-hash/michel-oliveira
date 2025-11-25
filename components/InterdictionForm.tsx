
import React, { useState } from 'react';
import { User, DocumentType } from '../types';
import { Button } from './UI';
import { refineInterdictionDetails } from '../services/geminiService';
import { Save, Sparkles, Ban } from 'lucide-react';

interface InterdictionFormProps {
  user: User;
  onSave: (doc: any) => void;
  onCancel: () => void;
  initialNumber?: string;
}

export const InterdictionForm: React.FC<InterdictionFormProps> = ({ user, onSave, onCancel, initialNumber }) => {
  const [loadingAI, setLoadingAI] = useState(false);
  
  const [formData, setFormData] = useState({
    numero: initialNumber || '01',
    ano: new Date().getFullYear().toString(),
    
    // Checkboxes
    tipoInterdicao: '', // PROVISÓRIA | PERMANENTE
    escopoInterdicao: '', // TOTAL | PARCIAL | ÁREA
    
    // Dados da Inspeção
    dataInspecao: new Date().toISOString().split('T')[0],
    no_local: '', // "no (a):"
    
    // Pessoas
    morador: '',
    proprietario: '',
    
    // Endereço
    endereco: '',
    numeroImovel: '',
    bairro: '',
    referencia: '',
    telefone: '',
    
    // Constatação
    situacaoCriticaDo: '', // "Foi constatado a situação crítica de estabilidade e segurança do (a)..."
    
    // Assinaturas e Datas
    dataAssinatura: new Date().toISOString().split('T')[0],
    
    // Testemunhas
    testemunha1: '',
    rg1: '',
    testemunha2: '',
    rg2: '',
    
    // Composição Familiar (5 rows fixed)
    familia: [
        { nome: '', idade: '' },
        { nome: '', idade: '' },
        { nome: '', idade: '' },
        { nome: '', idade: '' },
        { nome: '', idade: '' },
    ],
    
    // Info Complementar (AI Target)
    infoComplementar: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFamilyChange = (index: number, field: 'nome' | 'idade', value: string) => {
    const newFamilia = [...formData.familia];
    newFamilia[index][field] = value;
    setFormData(prev => ({ ...prev, familia: newFamilia }));
  };

  const handleAI = async () => {
    if (!formData.infoComplementar || formData.infoComplementar.length < 5) {
        alert("Preencha algumas informações básicas para a IA refinar.");
        return;
    }
    setLoadingAI(true);
    try {
        const refined = await refineInterdictionDetails(formData.infoComplementar);
        setFormData(prev => ({ ...prev, infoComplementar: refined }));
    } catch (e) {
        alert("Erro na IA. Tente novamente.");
    } finally {
        setLoadingAI(false);
    }
  };

  const handleSubmit = () => {
    const docPayload = {
      title: `Termo de Interdição ${formData.numero}/${formData.ano}`,
      type: DocumentType.INTERDICAO,
      location: `${formData.endereco}, ${formData.numeroImovel} - ${formData.bairro}`,
      content: JSON.stringify(formData),
      details: formData.infoComplementar
    };
    onSave(docPayload);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Header Toolbar */}
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div>
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <div className="bg-red-600 text-white p-1 rounded"><Ban size={18}/></div>
            Termo de Interdição
            </h2>
            <p className="text-sm text-slate-500">Emitir nova interdição</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={onCancel} className="w-auto">Cancelar</Button>
            <Button variant="danger" onClick={handleSubmit} className="w-auto bg-red-600 hover:bg-red-700 text-white">
                <Save className="mr-2" size={18} />
                Emitir Termo
            </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 bg-slate-100">
        {/* Document Simulation */}
        <div className="max-w-4xl mx-auto bg-white shadow-lg border border-slate-300 p-8 min-h-[1200px] relative">
            
            {/* Top Header */}
            <div className="flex justify-between items-start mb-6 border-b-2 border-slate-800 pb-4">
                <div className="w-24 h-24 flex items-center justify-center">
                    <img 
                      src="https://mangaratiba.rj.gov.br/novoportal/assets/img/brasao.png" 
                      alt="Brasão Mangaratiba" 
                      className="w-full h-full object-contain"
                    />
                </div>
                <div className="text-center pt-2">
                    <h2 className="font-bold text-lg text-slate-900 leading-tight">Estado do Rio de Janeiro</h2>
                    <h2 className="font-bold text-lg text-slate-900 leading-tight">Prefeitura Municipal de Mangaratiba</h2>
                    <h2 className="font-bold text-lg text-slate-900 leading-tight">Secretaria Municipal de Defesa Civil</h2>
                    <h3 className="font-medium text-slate-700 mt-1">Setor Técnico</h3>
                </div>
                <div className="w-24 h-24 flex items-center justify-center">
                    <img 
                      src="https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Defesa_Civil_logo.png/480px-Defesa_Civil_logo.png" 
                      alt="Defesa Civil" 
                      className="w-full h-full object-contain"
                    />
                </div>
            </div>

            {/* Title Bar */}
            <div className="relative mb-8">
                <div className="bg-red-600 text-white font-bold text-center text-xl py-2 uppercase border-2 border-red-700">
                    TERMO DE INTERDIÇÃO
                </div>
                <div className="absolute right-0 top-0 bottom-0 bg-white border-2 border-red-600 flex items-center px-4 ml-2 translate-x-2 -translate-y-2 shadow-sm">
                    <span className="text-red-600 font-bold mr-2">Nº</span>
                    <input 
                        name="numero"
                        value={formData.numero}
                        onChange={handleChange}
                        className="w-12 text-center border-b border-red-600 outline-none text-black bg-white"
                        placeholder="___"
                    />
                    <span className="text-red-600 font-bold mx-1">/</span>
                    <input 
                        name="ano"
                        value={formData.ano}
                        onChange={handleChange}
                        className="w-16 text-center border-b border-red-600 outline-none text-black bg-white"
                    />
                </div>
            </div>

            {/* Checkboxes */}
            <div className="flex justify-center gap-12 mb-6">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="tipoInterdicao" value="PROVISORIA" onChange={handleChange} className="w-6 h-6 border-2 border-black" />
                    <span className="font-bold text-lg uppercase text-black">PROVISÓRIA</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="tipoInterdicao" value="PERMANENTE" onChange={handleChange} className="w-6 h-6 border-2 border-black" />
                    <span className="font-bold text-lg uppercase text-black">PERMANENTE</span>
                </label>
            </div>
            <div className="flex justify-center gap-12 mb-8">
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="escopoInterdicao" value="TOTAL" onChange={handleChange} className="w-5 h-5 border-2 border-black" />
                    <span className="font-bold uppercase text-black">TOTAL</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="escopoInterdicao" value="PARCIAL" onChange={handleChange} className="w-5 h-5 border-2 border-black" />
                    <span className="font-bold uppercase text-black">PARCIAL</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="escopoInterdicao" value="AREA" onChange={handleChange} className="w-5 h-5 border-2 border-black" />
                    <span className="font-bold uppercase text-black">ÁREA</span>
                </label>
            </div>

            {/* Body Fields */}
            <div className="space-y-4 text-slate-900 leading-loose">
                <div className="flex flex-wrap items-baseline gap-2">
                    <span>Após inspeção realizada por esta Secretaria Municipal de Defesa Civil em</span>
                    <input type="date" name="dataInspecao" value={formData.dataInspecao} onChange={handleChange} className="border-b border-black outline-none w-36 bg-white text-black px-1" />
                    <span>,</span>
                </div>
                
                <div className="flex items-baseline gap-2">
                    <span className="whitespace-nowrap">no (a):</span>
                    <input name="no_local" value={formData.no_local} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" placeholder="Local específico (Ex: Edificação Residencial)" />
                </div>

                <div className="flex items-baseline gap-2">
                    <span className="whitespace-nowrap">tendo como morador Sr.(a)</span>
                    <input name="morador" value={formData.morador} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" />
                </div>

                <div className="flex items-baseline gap-2">
                    <span className="whitespace-nowrap">e Proprietário Sr.(a)</span>
                    <input name="proprietario" value={formData.proprietario} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" />
                </div>

                <div className="flex items-baseline gap-2">
                    <span className="whitespace-nowrap">Endereço:</span>
                    <input name="endereco" value={formData.endereco} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" />
                </div>

                <div className="flex items-baseline gap-4">
                    <div className="flex items-baseline gap-2 w-1/4">
                        <span>Nº:</span>
                        <input name="numeroImovel" value={formData.numeroImovel} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" />
                    </div>
                    <div className="flex items-baseline gap-2 flex-1">
                        <span>Bairro:</span>
                        <input name="bairro" value={formData.bairro} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" />
                    </div>
                </div>

                <div className="flex items-baseline gap-4">
                    <div className="flex items-baseline gap-2 flex-1">
                        <span>Referência:</span>
                        <input name="referencia" value={formData.referencia} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" />
                    </div>
                    <div className="flex items-baseline gap-2 w-1/3">
                        <span>Tel.:</span>
                        <input name="telefone" value={formData.telefone} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" />
                    </div>
                </div>

                <div className="flex items-baseline gap-2 pt-2">
                    <span className="whitespace-nowrap">Foi constatado a situação crítica de estabilidade e segurança do (a)</span>
                    <input name="situacaoCriticaDo" value={formData.situacaoCriticaDo} onChange={handleChange} className="flex-1 border-b border-black outline-none bg-white text-black px-1" placeholder="Ex: Muro de contenção / Imóvel residencial" />
                </div>
            </div>

            {/* Legal Warning Box */}
            <div className="bg-red-600 text-white p-4 text-justify text-xs font-medium my-6 border border-red-700">
                Conforme a Lei Federal 12.608/2012 – Art. 5º e art 8º, considerado a gravidade da situação, apresentando possibilidade 
                de risco à vida, ficando o imóvel interditado para o uso. O responsável do imóvel deverá providenciar a sua desocupação, 
                bem como dar conhecimento deste alto a todos os ocupantes e usuários do imóvel, e o seu proprietário ou possuidor quando 
                não for o próprio. O imóvel só poderá ser utilizado e/ou acesso a moradia, com a eliminação do risco e com o Auto de 
                Desinterdição do mesmo. Outrossim, fica o morador ciente de que a Administração Pública Municipal não se responsabiliza 
                pela conservação e vigilância do imóvel interditado, cabendo ao proprietário provê-las. Deve também providenciar o 
                desligamento de todas as utilidades (água, energia elétrica, gás, etc.) todo o quanto antes o possível.
            </div>

            {/* Signatures */}
            <div className="flex justify-between items-end mt-8 mb-6 px-4">
                <div className="text-center flex-1">
                    <p className="mb-2">Mangaratiba, <input type="date" value={formData.dataAssinatura} onChange={e => setFormData({...formData, dataAssinatura: e.target.value})} className="bg-white text-black border-b border-black outline-none text-center" /></p>
                    <div className="border-t border-black mt-8 pt-1 w-4/5 mx-auto">
                        <p className="font-bold text-black text-sm">{user.fullName}</p>
                        <p className="text-black text-xs">Tec. Responsável da Defesa Civil</p>
                    </div>
                </div>
                <div className="text-center flex-1">
                    <p className="mb-2">CIENTE, <span className="inline-block w-32 border-b border-black"></span></p>
                    <div className="border-t border-black mt-8 pt-1 w-4/5 mx-auto">
                        <p className="text-black text-xs pt-4">Morador</p>
                    </div>
                </div>
            </div>

            {/* Witnesses */}
            <div className="border border-slate-300 p-2 mb-6">
                <p className="font-bold text-black mb-2">Testemunhas:</p>
                <div className="mb-2">
                    <div className="flex gap-2 mb-1">
                        <span>1.</span>
                        <input name="testemunha1" value={formData.testemunha1} onChange={handleChange} className="flex-1 border-b border-slate-300 outline-none bg-white text-black px-1" />
                    </div>
                    <div className="flex justify-end gap-2">
                        <span>R.G./C.P.F.</span>
                        <input name="rg1" value={formData.rg1} onChange={handleChange} className="w-1/3 border-b border-slate-300 outline-none bg-white text-black px-1" />
                    </div>
                </div>
                <div>
                    <div className="flex gap-2 mb-1">
                        <span>2.</span>
                        <input name="testemunha2" value={formData.testemunha2} onChange={handleChange} className="flex-1 border-b border-slate-300 outline-none bg-white text-black px-1" />
                    </div>
                    <div className="flex justify-end gap-2">
                        <span>R.G./C.P.F.</span>
                        <input name="rg2" value={formData.rg2} onChange={handleChange} className="w-1/3 border-b border-slate-300 outline-none bg-white text-black px-1" />
                    </div>
                </div>
            </div>

            {/* Family Composition Table */}
            <div className="mb-6">
                <p className="font-bold text-black mb-2">Composição Familiar:</p>
                {formData.familia.map((membro, index) => (
                    <div key={index} className="flex items-end gap-2 mb-1">
                        <span className="w-4 text-right">{index + 1}</span>
                        <input 
                            value={membro.nome}
                            onChange={(e) => handleFamilyChange(index, 'nome', e.target.value)}
                            className="flex-1 border-b border-slate-300 outline-none bg-white text-black px-1"
                        />
                        <span className="whitespace-nowrap">Idade:</span>
                        <input 
                            value={membro.idade}
                            onChange={(e) => handleFamilyChange(index, 'idade', e.target.value)}
                            className="w-16 border-b border-slate-300 outline-none bg-white text-black px-1 text-center"
                        />
                    </div>
                ))}
            </div>

            {/* Info Complementar (AI) */}
            <div className="mb-8">
                 <div className="flex justify-between items-end mb-2">
                    <p className="font-bold text-black">Informações complementares:</p>
                    <button 
                        onClick={handleAI}
                        disabled={loadingAI}
                        className="text-xs flex items-center bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                    >
                        <Sparkles size={14} className="mr-1" />
                        {loadingAI ? 'Refinando...' : 'Refinar com IA'}
                    </button>
                 </div>
                 <textarea 
                    name="infoComplementar"
                    value={formData.infoComplementar}
                    onChange={handleChange}
                    className="w-full h-40 p-2 border border-slate-400 border-dashed rounded bg-white text-black resize-none outline-none leading-7"
                    style={{backgroundImage: 'linear-gradient(transparent, transparent 27px, #e2e8f0 27px)', backgroundSize: '100% 28px', lineHeight: '28px'}}
                    placeholder="Escreva os detalhes aqui e clique em 'Refinar com IA'..."
                 />
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-slate-500 border-t border-slate-200 pt-4 mt-8">
                <p>Mangaratiba – RJ CEP 23860-000</p>
                <p className="font-bold text-red-600">Tel:(21) 2780-4155 - Emergência 199 – E-mail: defesacivil@mangaratiba.rj.gov.com</p>
            </div>
            
        </div>
      </div>
    </div>
  );
};
