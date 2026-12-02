import { Component, OnInit, inject, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PortalService } from '../../services/portal.service';
import { Pagamento } from '../../models/portal.models';

@Component({
  selector: 'app-pagamentos',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatCardModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './pagamentos.component.html',
  styleUrl: './pagamentos.component.css'
})
export class PagamentosComponent implements OnInit {
  private readonly portalService = inject(PortalService);

  colunas = ['id', 'clienteNome', 'valor', 'status', 'dataPagamento'];
  itens = signal<Pagamento[]>([]);
  carregando = signal(false);
  erro = signal<string | null>(null);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.portalService.listarPagamentos().subscribe({
      next: (dados) => {
        this.itens.set(dados);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Erro ao carregar pagamentos da API.');
        this.carregando.set(false);
      }
    });
  }
}