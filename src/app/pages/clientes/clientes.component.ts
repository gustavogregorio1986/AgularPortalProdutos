import { Component, OnInit, TemplateRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { PortalService } from '../../services/portal.service';
import { Cliente, ClienteCriacaoDto } from '../../models/portal.models';

type ClienteFlexivel = Cliente & {
  Id?: number;
  NomeCliente?: string;
  EmailCliente?: string;
  Cpf?: string;
  Sexo?: string;
  nome?: string;
  Nome?: string;
  email?: string;
  Email?: string;
};

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css',
})
export class ClientesComponent implements OnInit {
  private readonly portalService = inject(PortalService);
  private readonly dialog = inject(MatDialog);

  modalCadastroTpl = viewChild<TemplateRef<unknown>>('modalCadastro');

  colunas = ['id', 'nome', 'email', 'cpf', 'sexo', 'acoes'];
  itens = signal<Cliente[]>([]);
  carregando = signal(false);
  erro = signal<string | null>(null);
  salvando = signal(false);
  exportandoPdf = signal(false);

  editandoId: number | null = null;
  nomeCliente = '';
  emailCliente = '';
  cpf = '';
  sexo = '';

  ngOnInit(): void {
    this.carregar();
  }

  abrirModalCadastro(): void {
    this.editandoId = null;
    this.nomeCliente = '';
    this.emailCliente = '';
    this.cpf = '';
    this.sexo = '';
    this.erro.set(null);

    const tpl = this.modalCadastroTpl();
    if (!tpl) {
      return;
    }

    this.dialog.open(tpl, {
      width: '420px',
    });
  }

  abrirEditar(item: ClienteFlexivel): void {
    this.editandoId = Number(item.id ?? item.Id ?? 0) || null;
    this.nomeCliente = String(
      item.nomeCliente ?? item.NomeCliente ?? item.nome ?? item.Nome ?? ''
    );
    this.emailCliente = String(
      item.emailCliente ?? item.EmailCliente ?? item.email ?? item.Email ?? ''
    );
    this.cpf = String(item.cpf ?? item.Cpf ?? '');
    this.sexo = String(item.sexo ?? item.Sexo ?? '');
    this.erro.set(null);

    const tpl = this.modalCadastroTpl();
    if (!tpl) {
      return;
    }

    this.dialog.open(tpl, {
      width: '420px',
    });
  }

  fecharModalCadastro(): void {
    this.editandoId = null;
    this.dialog.closeAll();
  }

  salvarCliente(): void {
    if (!this.nomeCliente.trim()) {
      this.erro.set('Informe o nome do cliente.');
      return;
    }

    this.salvando.set(true);
    this.erro.set(null);

    if (this.editandoId != null) {
      const clienteAtualizado: Cliente = {
        id: this.editandoId,
        nomeCliente: this.nomeCliente.trim(),
        emailCliente: this.emailCliente.trim(),
        cpf: this.cpf.trim(),
        sexo: this.sexo.trim(),
      };

      // Ajuste o nome do método caso no PortalService esteja como atualizarCliente
      this.portalService.atualizarCliente(this.editandoId, clienteAtualizado).subscribe({
        next: () => {
          this.salvando.set(false);
          this.fecharModalCadastro();
          this.carregar();
        },
        error: () => {
          this.salvando.set(false);
          this.erro.set('Erro ao atualizar cliente na API.');
        },
      });
      return;
    }

    const payload: ClienteCriacaoDto = {
      nomeCliente: this.nomeCliente.trim(),
      emailCliente: this.emailCliente.trim(),
      cpf: this.cpf.trim(),
      sexo: this.sexo.trim(),
    };

    // Ajuste o nome do método caso no PortalService esteja como cadastrarCliente / adicionarCliente
    this.portalService.cadastrarCliente(payload).subscribe({
      next: () => {
        this.salvando.set(false);
        this.fecharModalCadastro();
        this.carregar();
      },
      error: () => {
        this.salvando.set(false);
        this.erro.set('Erro ao cadastrar cliente na API.');
      },
    });
  }

  excluir(item: ClienteFlexivel): void {
    const id = Number(item.id ?? item.Id ?? 0);
    if (!id) {
      return;
    }

    this.portalService.deletarCliente(id).subscribe({
      next: () => this.carregar(),
      error: () => this.erro.set('Erro ao excluir cliente na API.'),
    });
  }

  exportarPdf(): void {
    this.exportandoPdf.set(true);
    this.erro.set(null);

    this.portalService.exportarClientesPdf().subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'relatorio-clientes.pdf';
        link.click();
        window.URL.revokeObjectURL(url);
        this.exportandoPdf.set(false);
      },
      error: () => {
        this.exportandoPdf.set(false);
        this.erro.set('Erro ao exportar PDF de clientes.');
      },
    });
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);

    this.portalService.listarClientes().subscribe({
      next: (dados: unknown) => {
        const envelope =
          dados && typeof dados === 'object'
            ? (dados as { dados?: Cliente[]; Dados?: Cliente[] })
            : null;
        const lista = Array.isArray(dados)
          ? dados
          : (envelope?.dados ?? envelope?.Dados ?? []);
        this.itens.set(lista);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Erro ao carregar clientes da API.');
        this.carregando.set(false);
      },
    });
  }
}