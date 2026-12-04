import { Component, inject } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { map, shareReplay } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatListModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class App {
  private readonly breakpointObserver = inject(BreakpointObserver);

  readonly navItems: NavItem[] = [
    { label: 'Produtos', route: '/produtos', icon: 'inventory_2' },
    { label: 'Clientes', route: '/clientes', icon: 'people' },
    { label: 'Pagamentos', route: '/pagamentos', icon: 'payments' },
    { label: 'Auditoria', route: '/auditorias', icon: 'fact_check' },
    { label: 'Gráfico de Produtos', route: '/grafico-produtos', icon: 'bar_chart' }
  ];

  readonly isMobile$ = this.breakpointObserver
    .observe('(max-width: 840px)')
    .pipe(
      map((result) => result.matches),
      shareReplay({ bufferSize: 1, refCount: true })
    );
}