import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { ProdutoGraficoService } from '../../services/produto-grafico.service';
import { GraficoDados } from '../../models/grafico-dados.model';

export interface FatiaPizza {
  label: string;
  valor: number;
  percentagem: number;
  cor: string;
}

@Component({
  selector: 'app-grafico-produtos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatSelectModule,
    MatFormFieldModule,
    MatButtonModule
  ],
  templateUrl: './grafico-produtos.component.html',
  styleUrl: './grafico-produtos.component.css'
})
export class GraficoProdutosComponent implements OnInit {
  private readonly graficoService = inject(ProdutoGraficoService);

  // Paleta inspirada em dashboards executivos / Power BI
  private readonly coresPowerBi = [
    '#118DFF',
    '#12239E',
    '#E66C37',
    '#6B007B',
    '#E044A7',
    '#744EC2',
    '#D9B300',
    '#1AAB40',
    '#3599B8',
    '#DF382C'
  ];

  topSelecionado = 6;
  dadosEstoque: GraficoDados = { labels: [], valores: [] };
  dadosPreco: GraficoDados = { labels: [], valores: [] };
  carregando = false;
  erro = '';

  ngOnInit(): void {
    this.carregarGraficos();
  }

  carregarGraficos(): void {
    this.carregando = true;
    this.erro = '';

    this.graficoService.obterGraficoEstoque(this.topSelecionado).subscribe({
      next: (dados) => {
        this.dadosEstoque = dados;
        this.carregando = false;
      },
      error: () => {
        this.erro = 'Não foi possível carregar o gráfico de estoque.';
        this.carregando = false;
      }
    });

    this.graficoService.obterGraficoPreco(this.topSelecionado).subscribe({
      next: (dados) => {
        this.dadosPreco = dados;
      },
      error: () => {
        this.erro = 'Não foi possível carregar o gráfico de preço.';
      }
    });
  }

  calcularTotal(dados: GraficoDados): number {
    return dados.valores.reduce((acc, v) => acc + (v > 0 ? v : 0), 0);
  }

  montarFatiasPizza(dados: GraficoDados): FatiaPizza[] {
    const total = this.calcularTotal(dados);
    if (total <= 0) {
      return [];
    }

    return dados.labels
      .map((label, i) => {
        const valor = dados.valores[i] > 0 ? dados.valores[i] : 0;
        return {
          label,
          valor,
          percentagem: Number(((valor / total) * 100).toFixed(1)),
          cor: this.coresPowerBi[i % this.coresPowerBi.length]
        };
      })
      .filter((item) => item.valor > 0);
  }

  obterGradientePizza(dados: GraficoDados): string {
    const fatias = this.montarFatiasPizza(dados);
    if (fatias.length === 0) {
      return '#E5E7EB';
    }

    let acumulado = 0;
    const partes = fatias.map((f) => {
      const inicio = acumulado;
      acumulado += f.percentagem;
      return `${f.cor} ${inicio}% ${acumulado}%`;
    });

    return `conic-gradient(${partes.join(', ')})`;
  }
}