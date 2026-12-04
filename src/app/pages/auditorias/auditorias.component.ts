import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PortalService } from '../../services/portal.service';
import { LogAuditoria, RespostaApi } from '../../models/portal.models';
import { baixarPdf } from '../../utils/pdf.util';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './auditorias.component.html',
})
export class AuditoriasComponent implements OnInit {
  private readonly api = inject(PortalService);
  private readonly snack = inject(MatSnackBar);

  logs = signal<LogAuditoria[]>([]);
  carregando = signal<boolean>(false);
  cadastroAberto = signal<boolean>(false);
  salvando = signal<boolean>(false);
  colunas = ['acao', 'entidade', 'usuario', 'detalhes'];

  entidade: string | null = 'Produto';
  registroId: number | null = null;
  quantidade = 50;

  // Campos do formulário de cadastro
  novaEntidade = 'Produto';
  novoRegistroId: number | null = null;
  novaAcao = '';
  novosDetalhes = '';

  ngOnInit(): void {
    this.carregarTodos();
  }

  private avisar(msg: string): void {
    this.snack.open(msg, 'Fechar', { duration: 3500 });
  }

  private extrairMensagemErro(err: HttpErrorResponse, padrao: string): string {
    const corpo = err.error as RespostaApi | null | undefined;
    return (
      corpo?.Mensagem ??
      corpo?.mensagem ??
      corpo?.Erro ??
      corpo?.erro ??
      padrao
    );
  }

  alternarCadastro(): void {
    this.cadastroAberto.set(!this.cadastroAberto());
  }

  salvarCadastro(): void {
    if (!this.novaAcao.trim()) {
      this.avisar('Informe a ação antes de salvar.');
      return;
    }

    this.salvando.set(true);

    // Substitua este payload/chamada pelo método POST real do PortalService quando o endpoint existir
    const payload = {
      entidadeAfetada: this.novaEntidade,
      registroId: this.novoRegistroId,
      acao: this.novaAcao.trim(),
      detalhes: this.novosDetalhes.trim() || null,
    };

    console.log('Dados prontos para envio ao backend:', payload);

    this.salvando.set(false);
    this.cadastroAberto.set(false);
    this.novaAcao = '';
    this.novosDetalhes = '';
    this.novoRegistroId = null;
    this.avisar('Cadastro registrado no formulário.');
    this.carregarTodos();
  }

  carregarTodos(): void {
    this.carregando.set(true);
    this.api.listarLogsAuditoria().subscribe({
      next: (res) => {
        this.logs.set(res);
        this.carregando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.carregando.set(false);
        this.avisar(this.extrairMensagemErro(e, 'Erro ao carregar logs.'));
      },
    });
  }

  filtrar(): void {
    if (!this.entidade || this.registroId == null) {
      this.carregarTodos();
      return;
    }

    const entidadeSelecionada: string = this.entidade;
    const idRegistro: number = this.registroId;

    this.carregando.set(true);
    this.api.filtrarLogsAuditoria(entidadeSelecionada, idRegistro).subscribe({
      next: (res) => {
        this.logs.set(res);
        this.carregando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.carregando.set(false);
        this.avisar(this.extrairMensagemErro(e, 'Erro ao filtrar logs.'));
      },
    });
  }

  buscarAudit(): void {
    const qtd = this.quantidade && this.quantidade > 0 ? this.quantidade : 50;
    this.carregando.set(true);

    this.api.listarAuditPorQuantidade(qtd).subscribe({
      next: (res) => {
        this.logs.set(res);
        this.carregando.set(false);
      },
      error: (e: HttpErrorResponse) => {
        this.carregando.set(false);
        this.avisar(this.extrairMensagemErro(e, 'Erro ao buscar audit.'));
      },
    });
  }

  exportarPdf(): void {
    this.api.exportarPdfAuditoria().subscribe({
      next: (blob) => baixarPdf(blob, 'relatorio-auditoria.pdf'),
      error: async (e: HttpErrorResponse) => {
        if (e.error instanceof Blob) {
          const texto = await e.error.text();
          try {
            const json = JSON.parse(texto) as RespostaApi;
            const msg = json.Mensagem ?? json.mensagem ?? json.Erro ?? json.erro;
            if (msg) {
              this.avisar(msg);
              return;
            }
          } catch {
            // Ignora falha de parse se o retorno não for JSON
          }
        }
        this.avisar('Erro ao baixar PDF.');
      },
    });
  }
}