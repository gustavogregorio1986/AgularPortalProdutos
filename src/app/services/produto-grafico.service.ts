import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { GraficoDados } from '../models/grafico-dados.model';

@Injectable({
  providedIn: 'root'
})
export class ProdutoGraficoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://localhost:7174/api/produtos'; // ajuste para a URL/porta da sua API

  obterGraficoEstoque(top = 6): Observable<GraficoDados> {
    const params = new HttpParams().set('top', top);
    return this.http.get<GraficoDados>(`${this.baseUrl}/grafico-estoque`, { params });
  }

  obterGraficoPreco(top = 6): Observable<GraficoDados> {
    const params = new HttpParams().set('top', top);
    return this.http.get<GraficoDados>(`${this.baseUrl}/grafico-preco`, { params });
  }
}