
import { GoogleGenAI } from "@google/genai";
import { DocumentType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

interface GenerateDocumentParams {
  type: DocumentType;
  location: string;
  details: string;
  authorName: string;
  role: string;
}

export const generateDocumentDraft = async (params: GenerateDocumentParams): Promise<string> => {
  const { type, location, details, authorName, role } = params;

  const prompt = `
    Atue como um sistema inteligente da Secretaria de Defesa Civil de Mangaratiba.
    
    Tarefa: Redigir um documento oficial técnico.
    Tipo do Documento: ${type}
    Local da Ocorrência/Vistoria: ${location}
    Responsável Técnico: ${authorName} (${role})
    
    Detalhes observados (input bruto): "${details}"
    
    Requisitos:
    1. Use linguagem formal, técnica e objetiva (padrão ABNT/Redação Oficial).
    2. Estruture o documento com cabeçalho (apenas texto, sem formatação complexa), introdução, desenvolvimento (análise técnica) e conclusão/encaminhamento.
    3. Mantenha o tom de autoridade pública.
    4. Data atual: ${new Date().toLocaleDateString('pt-BR')}.
    5. O formato deve ser Markdown limpo.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Erro ao gerar o conteúdo do documento.";
  } catch (error) {
    console.error("Erro na chamada Gemini:", error);
    throw new Error("Falha ao comunicar com a IA para geração do documento.");
  }
};

export const refineOccurrenceReport = async (rawText: string, activityType: string): Promise<string> => {
  const prompt = `
    Você é um assistente da Defesa Civil de Mangaratiba.
    Tarefa: Reescrever o seguinte "Relato Sucinto" de um Registro de Ocorrência (R.O.).
    
    Tipo da Atividade: ${activityType}
    Texto Original (Rascunho/Anotações): "${rawText}"
    
    Requisitos:
    1. O texto deve ser técnico, impessoal (3ª pessoa) e direto.
    2. Use terminologia adequada para defesa civil (ex: "guarnição", "logrou êxito", "mitigação", "supressão").
    3. Deve descrever a ação realizada e o resultado final.
    4. Não adicione cabeçalhos, apenas o parágrafo do relato.
    5. Exemplo de estilo: "A equipe operacional dirigiu-se ao local supracitado, onde constatou risco de queda arbórea. Procedeu-se com o corte técnico e a desobstrução da via, eliminando o risco iminente."
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || rawText;
  } catch (error) {
    console.error("Erro ao refinar relato:", error);
    throw error;
  }
};

export const refineATRDContent = async (text: string, section: 'identificacao' | 'diagnostico' | 'recomendacoes'): Promise<string> => {
  let instruction = "";

  if (section === 'identificacao') {
    instruction = "Reescreva o texto para ser uma 'Identificação da Ocorrência' concisa. Descreva o fato gerador e o dano observado de forma objetiva (ex: 'Análise de local referente a danos causados em muro de contenção...').";
  } else if (section === 'diagnostico') {
    instruction = "Reescreva o texto para ser um 'Diagnóstico/Relatório Técnico'. Use linguagem de engenharia/geologia. Analise as causas, descreva patologias (fissuras, trincas, recalque, erosão) e conclua sobre o risco (iminente ou não). Seja detalhista e técnico.";
  } else if (section === 'recomendacoes') {
    instruction = "Reescreva o texto como 'Recomendações e Encaminhamentos'. Liste ações preventivas, corretivas ou mitigatórias necessárias (ex: isolamento, obras de contenção, monitoramento, demolição). Use verbos no imperativo ou infinitivo impessoal.";
  }

  const prompt = `
    Você é um engenheiro especialista da Defesa Civil.
    Seção do Relatório: ${section.toUpperCase()}
    Texto Rascunho: "${text}"
    
    Instrução Específica: ${instruction}
    
    Saída esperada: Apenas o texto revisado, em português formal e técnico. Sem introduções.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Erro ao refinar ATRD:", error);
    throw error;
  }
};

export const refineInterdictionDetails = async (text: string): Promise<string> => {
  const prompt = `
    Você é um agente da Defesa Civil emitindo um Termo de Interdição.
    Tarefa: Reescrever as "Informações Complementares" do termo.
    
    Texto Rascunho: "${text}"
    
    Requisitos:
    1. Linguagem jurídica e técnica (padrão Termo de Interdição).
    2. Justifique tecnicamente a razão da interdição (risco geológico, colapso estrutural, insalubridade).
    3. Mencione medidas imediatas tomadas.
    4. Seja assertivo sobre a salvaguarda da vida humana.
    5. Saída apenas do texto melhorado.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Erro ao refinar Interdição:", error);
    throw error;
  }
};
