import { Component, OnInit, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PortalService } from '../../services/portal.service';
import { Pagamento, PagamentoCriacaoDto } from '../../models/portal.models';

type PagamentoLinha = Pagamento & {
  Id?: number;
  ProdutoId?: number;
  Preco?: number | null;
  Cartao?: string | null;
  Parcela?: number | null;
  StatusCartao?: string | number | null;
  StatusPagamento?: string | number;
  DataPagamento?: string;
};

@Component({
  selector: 'app-pagamentos',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './pagamentos.component.html',
  styleUrl: './pagamentos.component.css',
})
export class PagamentosComponent implements OnInit {
  private readonly portalService = inject(PortalService);
  private readonly dialog = inject(MatDialog);

  modalCadastroTpl = viewChild<TemplateRef<unknown>>('modalCadastro');

  colunas = ['id', 'produtoId', 'preco', 'cartao', 'parcela', 'statusPagamento', 'dataPagamento'];
  itens = signal<PagamentoLinha[]>([]);
  carregando = signal(false);
  erro = signal<string | null>(null);
  salvando = signal(false);

  produtoId: number | null = null;
  preco: number | null = null;
  dinheiro: number | null = 0;
  troco: number | null = 0;
  cartao = '';
  parcela: number | null = 1;
  statusCartao: number = 1;

  ngOnInit(): void {
    this.carregar();
  }

  abrirModalCadastro(): void {
    this.produtoId = null;
    this.preco = null;
    this.dinheiro = 0;
    this.troco = 0;
    this.cartao = '';
    this.parcela = 1;
    this.statusCartao = 1;
    this.erro.set(null);

    const tpl = this.modalCadastroTpl();
    if (tpl) {
      this.dialog.open(tpl, { width: '420px' });
    }
  }

  fecharModal(): void {
    this.dialog.closeAll();
  }

  salvarPagamento(): void {
    const idProduto = Number(this.produtoId);
    const valorPreco = Number(this.preco);

    if (!Number.isInteger(idProduto) || idProduto <= 0) {
      this.erro.set('Informe um ID de produto válido.');
      return;
    }

    if (Number.isNaN(valorPreco) || valorPreco <= 0) {
      this.erro.set('Informe um preço válido.');
      return;
    }

    this.salvando.set(true);
    this.erro.set(null);

    this.portalService.obterProdutoPorId(idProduto).subscribe({
      next: (produto) => {
        const prod = produto as unknown as { clienteId?: number; ClienteId?: number };
        const clienteIdResolvido = prod.clienteId ?? prod.ClienteId ?? 1;
        this.enviarPagamento(idProduto, clienteIdResolvido, valorPreco);
      },
      error: () => {
        this.enviarPagamento(idProduto, 1, valorPreco);
      },
    });
  }

  private enviarPagamento(produtoId: number, clienteId: number, preco: number): void {
    const payload = {
      produtoId,
      clienteId,
      preco,
      dinheiro:
        this.dinheiro != null && !Number.isNaN(Number(this.dinheiro))
          ? Number(this.dinheiro)
          : 0,
      troco:
        this.troco != null && !Number.isNaN(Number(this.troco))
          ? Number(this.troco)
          : 0,
      cartao: this.cartao.trim() || null,
      parcela:
        this.parcela != null && Number(this.parcela) > 0 ? Number(this.parcela) : 1,
      statusCartao: Number(this.statusCartao) || 1,
    } as unknown as PagamentoCriacaoDto;

    this.portalService.registrarPagamento(payload).subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
      },
      error: (err: unknown) => {
        this.salvando.set(false);
        const httpErr = err as { error?: { mensagem?: string; erro?: string; title?: string } };
        this.erro.set(
          httpErr?.error?.mensagem ??
            httpErr?.error?.erro ??
            httpErr?.error?.title ??
            'Erro ao salvar pagamento na API.'
        );
      },
    });
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.portalService.listarPagamentos().subscribe({
      next: (dados) => {
        this.itens.set(dados as PagamentoLinha[]);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Erro ao carregar pagamentos da API.');
        this.carregando.set(false);
      },
    });
  }

  obterDataValida(valor: unknown): Date | string | null {
    if (!valor || (typeof valor === 'string' && valor.startsWith('0001-01-01'))) {
      return null;
    }

    const data = new Date(valor as string | number | Date);
    return Number.isNaN(data.getTime()) || data.getUTCFullYear() <= 1 ? null : data;
  }
}