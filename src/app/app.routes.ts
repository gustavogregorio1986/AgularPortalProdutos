// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { ProdutosComponent } from './pages/produtos/produtos.component';
import { ClientesComponent } from './pages/clientes/clientes.component';
import { PagamentosComponent } from './pages/pagamentos/pagamentos.component';
import { AuditoriasComponent } from './pages/auditorias/auditorias.component';
import { GraficoProdutosComponent } from './pages/grafico-produtos/grafico-produtos.component';

export const routes: Routes = [
  { path: '', redirectTo: 'produtos', pathMatch: 'full' },
  { path: 'produtos', component: ProdutosComponent },
  { path: 'clientes', component: ClientesComponent },
  { path: 'pagamentos', component: PagamentosComponent },
  { path: 'auditorias', component: AuditoriasComponent },
  { path: 'grafico-produtos', component: GraficoProdutosComponent }
];