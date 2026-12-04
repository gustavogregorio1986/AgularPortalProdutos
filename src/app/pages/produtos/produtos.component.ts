import { Component, OnInit, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PortalService } from '../../services/portal.service';
import { Produto, ProdutoCriacaoDto } from '../../models/portal.models';

type ProdutoFlexivel = Produto & {
  Id?: number;
  NomeProduto?: string;
  Quantidade?: number;
  Preco?: number;
  UnidadesRestantes?: number;
  DataFabricacao?: string;
  ClienteId?: number;
  produtoId?: number;
  data_fabricacao?: string;
};

@Component({
  selector: 'app-produtos',
  standalone: true,
  imports: [
    FormsModule,
    CurrencyPipe,
    MatTableModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './produtos.component.html',
  styleUrl: './produtos.component.css',
})
export class ProdutosComponent implements OnInit {
  private readonly portalService = inject(PortalService);
  private readonly dialog = inject(MatDialog);

  modalFormTpl = viewChild<TemplateRef<unknown>>('modalForm');

  colunas = ['id', 'nome', 'preco', 'quantidade', 'acoes'];
  itens = signal<Produto[]>([]);
  carregando = signal(false);
  erro = signal<string | null>(null);
  salvando = signal(false);
  exportandoPdf = signal(false);

  editandoId: number | null = null;
  nomeProduto = '';
  preco: number | null = null;
  quantidade: number | null = null;
  unidadesRestantes: number | null = null;
  dataFabricacao = '';
  clienteId: number | null = null;

  ngOnInit(): void {
    this.carregar();
  }

  private toNumberOrNull(valor: unknown): number | null {
    if (valor === null || valor === undefined || String(valor).trim() === '') {
      return null;
    }
    const num = Number(valor);
    return Number.isNaN(num) ? null : num;
  }

  abrirNovo(): void {
    this.editandoId = null;
    this.nomeProduto = '';
    this.preco = null;
    this.quantidade = 1;
    this.unidadesRestantes = 1;
    this.dataFabricacao = new Date().toISOString().slice(0, 10);
    this.clienteId = null;
    this.erro.set(null);

    const tpl = this.modalFormTpl();
    if (tpl) {
      this.dialog.open(tpl, { width: '440px' });
    }
  }

  abrirEditar(item: ProdutoFlexivel): void {
    const dataRaw = String(
      item.dataFabricacao ?? item.DataFabricacao ?? item.data_fabricacao ?? ''
    );
    const qtdInicial = Number(item.quantidade ?? item.Quantidade ?? 0);

    this.editandoId = Number(item.id ?? item.Id ?? item.produtoId ?? 0) || null;
    this.nomeProduto = String(item.nomeProduto ?? item.NomeProduto ?? '');
    this.preco = Number(item.preco ?? item.Preco ?? 0);
    this.quantidade = qtdInicial;
    this.unidadesRestantes = Number(
      item.unidadesRestantes ?? item.UnidadesRestantes ?? qtdInicial
    );
    this.dataFabricacao = dataRaw ? dataRaw.slice(0, 10) : new Date().toISOString().slice(0, 10);
    this.clienteId = Number(item.clienteId ?? item.ClienteId ?? 0) || null;
    this.erro.set(null);

    const tpl = this.modalFormTpl();
    if (tpl) {
      this.dialog.open(tpl, { width: '440px' });
    }
  }

  fecharModal(): void {
    this.dialog.closeAll();
  }

  salvar(): void {
    if (!this.nomeProduto.trim()) {
      this.erro.set('Informe o nome do produto.');
      return;
    }

    const precoNum = this.toNumberOrNull(this.preco);
    if (precoNum === null || precoNum < 0) {
      this.erro.set('Informe um preço válido.');
      return;
    }

    const clienteIdNum = this.toNumberOrNull(this.clienteId);
    if (clienteIdNum === null || clienteIdNum <= 0) {
      this.erro.set('Informe um ID de cliente válido.');
      return;
    }

    const qtd = this.toNumberOrNull(this.quantidade) ?? 0;
    const restantes = this.toNumberOrNull(this.unidadesRestantes) ?? qtd;
    const dataIso = this.dataFabricacao
      ? new Date(`${this.dataFabricacao}T00:00:00`).toISOString()
      : new Date().toISOString();

    this.salvando.set(true);
    this.erro.set(null);

    if (this.editandoId != null) {
      const produtoAtualizado: Produto = {
        id: this.editandoId,
        nomeProduto: this.nomeProduto.trim(),
        preco: precoNum,
        quantidade: qtd,
        unidadesRestantes: restantes,
        dataFabricacao: dataIso,
        clienteId: clienteIdNum,
      };

      this.portalService.atualizarProduto(this.editandoId, produtoAtualizado).subscribe({
        next: () => {
          this.salvando.set(false);
          this.fecharModal();
          this.carregar();
        },
        error: () => {
          this.salvando.set(false);
          this.erro.set('Erro ao atualizar produto na API.');
        },
      });
      return;
    }

    const dto: ProdutoCriacaoDto = {
      nomeProduto: this.nomeProduto.trim(),
      preco: precoNum,
      quantidade: qtd,
      unidadesRestantes: restantes,
      dataFabricacao: dataIso,
      clienteId: clienteIdNum,
    };

    this.portalService.cadastrarProduto(dto).subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModal();
        this.carregar();
      },
      error: () => {
        this.salvando.set(false);
        this.erro.set('Erro ao cadastrar produto na API.');
      },
    });
  }

  excluir(item: ProdutoFlexivel): void {
    const id = Number(item.id ?? item.Id ?? item.produtoId);
    if (!id) {
      return;
    }

    this.portalService.deletarProduto(id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Erro ao excluir produto na API.'),
    });
  }

  exportarPdf(): void {
    this.exportandoPdf.set(true);
    this.erro.set(null);

    this.portalService.exportarPdfProdutos().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'relatorio-produtos.pdf';
        link.click();
        window.URL.revokeObjectURL(url);
        this.exportandoPdf.set(false);
      },
      error: () => {
        this.exportandoPdf.set(false);
        this.erro.set('Erro ao exportar PDF de produtos.');
      },
    });
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.portalService.listarProdutos().subscribe({
      next: (dados: unknown) => {
        const envelope =
          dados && typeof dados === 'object'
            ? (dados as { dados?: Produto[]; Dados?: Produto[] })
            : null;
        const lista = Array.isArray(dados)
          ? dados
          : (envelope?.dados ?? envelope?.Dados ?? []);
        this.itens.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Erro ao carregar produtos da API.');
        this.carregando.set(false);
      },
    });
  }
}