import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Cliente,
  ClienteCriacaoDto,
  LogAuditoria,
  Pagamento,
  PagamentoCriacaoDto,
  Produto,
  ProdutoCriacaoDto,
  RespostaApi
} from '../models/portal.models';

@Injectable({ providedIn: 'root' })
export class PortalService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://localhost:7174/api';

  // --- PRODUTOS ---
  listarProdutos = (): Observable<Produto[]> =>
    this.http.get<Produto[]>(`${this.apiUrl}/produtos`);

  obterProdutoPorId = (id: number): Observable<Produto> =>
    this.http.get<Produto>(`${this.apiUrl}/produtos/${id}`);

  cadastrarProduto = (dto: ProdutoCriacaoDto): Observable<RespostaApi> =>
    this.http.post<RespostaApi>(`${this.apiUrl}/produtos`, dto);

  atualizarProduto = (id: number, produto: Produto): Observable<void> =>
    this.http.put<void>(`${this.apiUrl}/produtos/${id}`, produto);

  deletarProduto = (id: number): Observable<void> =>
    this.http.delete<void>(`${this.apiUrl}/produtos/${id}`);

  popularAuditoriaProdutos = (): Observable<RespostaApi> =>
    this.http.post<RespostaApi>(`${this.apiUrl}/produtos/popular-auditoria-antiga`, {});

  exportarPdfProdutos = (): Observable<Blob> =>
    this.http.get(`${this.apiUrl}/produtos/exportar-pdf`, { responseType: 'blob' });

  // --- CLIENTES ---
  listarClientes = (): Observable<Cliente[]> =>
    this.http.get<Cliente[]>(`${this.apiUrl}/clientes`);

  obterClientePorId = (id: number): Observable<Cliente> =>
    this.http.get<Cliente>(`${this.apiUrl}/clientes/${id}`);

  cadastrarCliente = (dto: ClienteCriacaoDto): Observable<RespostaApi> =>
    this.http.post<RespostaApi>(`${this.apiUrl}/clientes`, dto);

  atualizarCliente = (id: number, cliente: Cliente): Observable<void> =>
    this.http.put<void>(`${this.apiUrl}/clientes/${id}`, cliente);

  deletarCliente = (id: number): Observable<void> =>
    this.http.delete<void>(`${this.apiUrl}/clientes/${id}`);

  popularAuditoriaClientes = (): Observable<RespostaApi> =>
    this.http.post<RespostaApi>(`${this.apiUrl}/clientes/popular-auditoria-antiga`, {});

  exportarPdfClientes = (): Observable<Blob> =>
    this.http.get(`${this.apiUrl}/clientes/exportar-pdf`, { responseType: 'blob' });

  exportarClientesPdf = (): Observable<Blob> => this.exportarPdfClientes();

  // --- PAGAMENTOS ---
  listarPagamentos = (): Observable<Pagamento[]> =>
    this.http.get<Pagamento[]>(`${this.apiUrl}/pagamentos`);

  obterPagamentoPorId = (id: number): Observable<Pagamento> =>
    this.http.get<Pagamento>(`${this.apiUrl}/pagamentos/${id}`);

  registrarPagamento = (dto: PagamentoCriacaoDto): Observable<RespostaApi> =>
    this.http.post<RespostaApi>(`${this.apiUrl}/pagamentos`, dto);

  atualizarPagamento = (id: number, pagamento: Pagamento): Observable<void> =>
    this.http.put<void>(`${this.apiUrl}/pagamentos/${id}`, pagamento);

  deletarPagamento = (id: number): Observable<void> =>
    this.http.delete<void>(`${this.apiUrl}/pagamentos/${id}`);

  corrigirStatusPagamentos = (): Observable<RespostaApi> =>
    this.http.post<RespostaApi>(`${this.apiUrl}/pagamentos/corrigir-status-antigos`, {});

  exportarPdfPagamentos = (): Observable<Blob> =>
    this.http.get(`${this.apiUrl}/pagamentos/exportar-pdf`, { responseType: 'blob' });

  exportarPdfPagamentosPorAno = (ano?: number): Observable<Blob> => {
    const params =
      ano != null ? new HttpParams().set('ano', ano.toString()) : undefined;
    return this.http.get(`${this.apiUrl}/pagamentos/exportar-pdf-por-ano`, {
      params,
      responseType: 'blob',
    });
  };

  // --- AUDITORIA ---
  listarLogsAuditoria = (): Observable<LogAuditoria[]> =>
    this.http.get<LogAuditoria[]>(`${this.apiUrl}/logauditoria`);

  filtrarLogsAuditoria = (entidade: string, registroId: number): Observable<LogAuditoria[]> => {
    const params = new HttpParams()
      .set('entidade', entidade)
      .set('registroId', registroId.toString());
    return this.http.get<LogAuditoria[]>(`${this.apiUrl}/logauditoria/filtro`, { params });
  };

  exportarPdfAuditoria = (): Observable<Blob> =>
    this.http.get(`${this.apiUrl}/auditoria/exportar-pdf`, { responseType: 'blob' });

  listarAuditPorQuantidade = (quantidade = 50): Observable<LogAuditoria[]> => {
    const params = new HttpParams().set('quantidade', quantidade.toString());
    return this.http.get<LogAuditoria[]>(`${this.apiUrl}/audit`, { params });
  };
}