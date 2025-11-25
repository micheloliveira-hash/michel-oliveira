
export enum UserRole {
  AGENTE = 'Agente de Defesa Civil',
  TECNICO = 'Técnico em Defesa Civil',
  ENGENHEIRO = 'Engenheiro',
  SECRETARIO = 'Secretário de Defesa Civil',
}

export interface User {
  id: string;
  fullName: string;
  matricula: string;
  role: UserRole;
  username: string; // Using matricula or email as username usually, sticking to simple username for prompt
}

export enum DocumentStatus {
  DRAFT = 'Rascunho',
  PENDING_REVIEW = 'Em Análise',
  APPROVED = 'Aprovado',
  ARCHIVED = 'Arquivado',
}

export enum DocumentType {
  VISTORIA = 'Relatório de Vistoria',
  INTERDICAO = 'Termo de Interdição',
  NOTIFICACAO = 'Notificação Preventiva',
  OCORRENCIA = 'Registro de Ocorrência',
  ATRD = 'Análise Técnica de Risco e Danos',
}

export interface CivilDocument {
  id: string;
  title: string;
  type: DocumentType;
  content: string; // stores JSON string for complicated forms like RO, or Markdown for simple ones
  details?: string; // Optional raw details for search/reference
  location: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  status: DocumentStatus;
}
