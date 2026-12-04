export interface ProdutoCriacaoDto {
  nomeProduto: string;
  quantidade: number;
  preco: number;
  unidadesRestantes: number;
  dataFabricacao: string;
  clienteId: number;
}

export interface Produto extends ProdutoCriacaoDto {
  id: number;
}

export interface ClienteCriacaoDto {
  nomeCliente: string;
  emailCliente: string;
  cpf: string;
  sexo?: string;
}

export interface Cliente extends ClienteCriacaoDto {
  id: number;
}

export interface PagamentoCriacaoDto {
  dinheiro?: number | null;
  troco?: number | null;
  preco?: number | null;
  cartao?: string | null;
  parcela?: number | null;
  statusCartao?: string | number | null;
  produtoId: number;
  clienteId: number;
}

export interface Pagamento extends PagamentoCriacaoDto {
  id: number;
  dataPagamento?: string;
  statusPagamento?: string | number;
  produto?: { nomeProduto?: string };
}

export interface LogAuditoria {
  id?: number;
  dataOcorrencia?: string;
  usuarioId?: string;
  usuarioEmail?: string;
  acao?: string;
  entidadeAfetada?: string;
  registroId?: number | null;
  detalhes?: string;
  detalhesJson?: string;
}

export interface RespostaApi {
  mensagem?: string;
  Mensagem?: string;
  erro?: string;
  Erro?: string;
  statusDetectado?: string;
  StatusDetectado?: string;
}