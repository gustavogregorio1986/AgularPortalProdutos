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
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PortalService } from '../../services/portal.service';
import { LogAuditoria } from '../../models/portal.models';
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
    MatSnackBarModule
  ],
  templateUrl: './auditorias.component.html'
})
export class AuditoriasComponent implements OnInit {
  private readonly api = inject(PortalService);
  private readonly snack = inject(MatSnackBar);

  logs = signal<LogAuditoria[]>([]);
  colunas = ['acao', 'entidade', 'usuario', 'detalhes'];

  entidade = 'Produto';
  registroId: number | null = null;
  quantidade = 50;

  ngOnInit(): void {
    this.carregarTodos();
  }

  private avisar(msg: string): void {
    this.snack.open(msg, 'Fechar', { duration: 3500 });
  }

  carregarTodos(): void {
    this.api.listarLogsAuditoria().subscribe({
      next: (res) => this.logs.set(res),
      error: (e: HttpErrorResponse) => this.avisar(e.error?.Mensagem ?? 'Erro ao carregar logs.')
    });
  }

  filtrar(): void {
    if (!this.entidade || !this.registroId) {
      this.carregarTodos();
      return;
    }
    this.api.filtrarLogsAuditoria(this.entidade, this.registroId).subscribe({
      next: (res) => this.logs.set(res),
      error: (e: HttpErrorResponse) => this.avisar(e.error?.Mensagem ?? 'Erro ao filtrar logs.')
    });
  }

  buscarAudit(): void {
    this.api.listarAuditPorQuantidade(this.quantidade || 50).subscribe({
      next: (res) => this.logs.set(res),
      error: (e: HttpErrorResponse) => this.avisar(e.error?.Mensagem ?? 'Erro ao buscar audit.')
    });
  }

  exportarPdf(): void {
    this.api.exportarPdfAuditoria().subscribe({
      next: (blob) => baixarPdf(blob, 'relatorio-auditoria.pdf'),
      error: () => this.avisar('Erro ao baixar PDF.')
    });
  }
}