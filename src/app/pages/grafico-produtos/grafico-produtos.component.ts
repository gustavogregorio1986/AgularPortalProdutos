import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { ProdutoGraficoService } from '../../services/produto-grafico.service';
import { GraficoDados } from '../../models/grafico-dados.model';

export interface FatiaSvg {
  label: string;
  valor: number;
  percentagem: number;
  cor: string;
  pathD: string;
}

export interface BarraItem {
  label: string;
  valor: number;
  cor: string;
  larguraPct: number;
  alturaPct: number;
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
  metricaPizza: 'preco' | 'estoque' = 'preco';
  produtoSelecionado: string | null = null;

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
    this.produtoSelecionado = null;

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

  alternarProdutoSelecionado(label: string): void {
    this.produtoSelecionado = this.produtoSelecionado === label ? null : label;
  }

  obterDadosPizzaAtuais(): GraficoDados {
    return this.metricaPizza === 'preco' ? this.dadosPreco : this.dadosEstoque;
  }

  calcularTotal(dados: GraficoDados): number {
    return dados.valores.reduce((acc, v) => acc + (v > 0 ? v : 0), 0);
  }

  obterMaiorPrecoLabel(): string {
    if (this.dadosPreco.valores.length === 0) {
      return '-';
    }
    let indiceMaior = 0;
    for (let i = 1; i < this.dadosPreco.valores.length; i++) {
      if (this.dadosPreco.valores[i] > this.dadosPreco.valores[indiceMaior]) {
        indiceMaior = i;
      }
    }
    return this.dadosPreco.labels[indiceMaior] ?? '-';
  }

  montarItensGrafico(dados: GraficoDados): BarraItem[] {
    const maximo = Math.max(...dados.valores.map((v) => (v > 0 ? v : 0)), 0);

    return dados.labels.map((label, i) => {
      const valor = dados.valores[i] > 0 ? dados.valores[i] : 0;
      const pct = maximo > 0 ? Math.round((valor / maximo) * 100) : 0;

      return {
        label,
        valor,
        cor: this.coresPowerBi[i % this.coresPowerBi.length],
        larguraPct: pct,
        alturaPct: pct
      };
    });
  }

  gerarFatiasPizzaSvg(dados: GraficoDados): FatiaSvg[] {
    const itensValidos = dados.labels
      .map((label, i) => ({
        label,
        valor: dados.valores[i] > 0 ? dados.valores[i] : 0,
        cor: this.coresPowerBi[i % this.coresPowerBi.length]
      }))
      .filter((item) => item.valor > 0);

    const total = itensValidos.reduce((acc, item) => acc + item.valor, 0);
    if (total <= 0) {
      return [];
    }

    const cx = 110;
    const cy = 110;
    const raio = 96;
    let anguloAtual = -90;

    return itensValidos.map((item) => {
      const frac = item.valor / total;
      const percentagem = Number((frac * 100).toFixed(1));

      if (frac >= 0.9999) {
        const pathCompleto = [
          `M ${cx} ${cy - raio}`,
          `A ${raio} ${raio} 0 1 0 ${cx} ${cy + raio}`,
          `A ${raio} ${raio} 0 1 0 ${cx} ${cy - raio}`,
          'Z'
        ].join(' ');

        return {
          ...item,
          percentagem,
          pathD: pathCompleto
        };
      }

      const anguloFim = anguloAtual + frac * 360;
      const inicioRad = (anguloAtual * Math.PI) / 180;
      const fimRad = (anguloFim * Math.PI) / 180;

      const x1 = cx + raio * Math.cos(inicioRad);
      const y1 = cy + raio * Math.sin(inicioRad);
      const x2 = cx + raio * Math.cos(fimRad);
      const y2 = cy + raio * Math.sin(fimRad);

      const largeArcFlag = frac > 0.5 ? 1 : 0;

      const pathD = [
        `M ${cx} ${cy}`,
        `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
        `A ${raio} ${raio} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
        'Z'
      ].join(' ');

      anguloAtual = anguloFim;

      return {
        ...item,
        percentagem,
        pathD
      };
    });
  }
}