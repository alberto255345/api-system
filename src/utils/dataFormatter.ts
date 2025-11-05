import { calculateLinearRegression, generateRegressionLine, Point, RegressionResult } from './regression';
import { GraphType } from '../domain/value-objects/GraphType';

/**
 * Interface para dados de entrada do formatter
 */
export interface GraphDataItem {
  date?: string;
  label?: string;
  value: number;
  x?: number;
  y?: number;
}

/**
 * Tipo de retorno para gráficos com labels (pie, line, bar, area)
 */
export interface GraphWithLabelsResult {
  type: string;
  title: string;
  data: {
    labels: string[];
    datasets: Array<{
      label?: string;
      data: number[];
      fill?: boolean;
      tension?: number;
    }>;
  };
}

/**
 * Tipo de retorno para gráfico scatter
 */
export interface ScatterGraphResult {
  type: string;
  title: string;
  data: {
    datasets: Array<{
      label: string;
      data: Point[];
      backgroundColor?: string;
      borderColor?: string;
      pointRadius?: number;
      pointHoverRadius?: number;
    }>;
  };
  regression?: {
    slope: number;
    intercept: number;
    r2: number;
    correlation: number;
    equation: string;
    linePoints: Point[];
  };
}

/**
 * Tipo de retorno união para o método format
 */
export type GraphResult = GraphWithLabelsResult | ScatterGraphResult;

/**
 * Formata dados para diferentes tipos de gráficos
 */
export class DataFormatter {
  /**
   * Formata dados conforme o tipo de gráfico solicitado
   */
  format(data: GraphDataItem[], type: GraphType, title: string): GraphResult {
    switch (type) {
      case GraphType.PIE:
        return this.formatForPie(data, title);
      case GraphType.LINE:
        return this.formatForLine(data, title);
      case GraphType.BAR:
        return this.formatForBar(data, title);
      case GraphType.AREA:
        return this.formatForArea(data, title);
      case GraphType.SCATTER:
        return this.formatForScatter(data, title);
      default:
        throw new Error(`Tipo de gráfico não suportado: ${type}`);
    }
  }

  /**
   * Formata dados para gráfico de pizza
   * Formato: { labels: [], datasets: [{ data: [] }] }
   */
  private formatForPie(data: GraphDataItem[], title: string): GraphWithLabelsResult {
    const labels: string[] = [];
    const values: number[] = [];

    data.forEach(item => {
      if (item.label && item.value !== undefined) {
        labels.push(item.label);
        values.push(item.value);
      } else if (item.date && item.value !== undefined) {
        labels.push(item.date);
        values.push(item.value);
      }
    });

    return {
      type: 'pie',
      title,
      data: {
        labels,
        datasets: [{
          data: values
        }]
      }
    };
  }

  /**
   * Formata dados para gráfico de linhas
   * Formato: { labels: [], datasets: [{ label: '', data: [] }] }
   */
  private formatForLine(data: GraphDataItem[], title: string): GraphWithLabelsResult {
    const labels: string[] = [];
    const values: number[] = [];

    data.forEach(item => {
      if (item.date && item.value !== undefined) {
        labels.push(item.date);
        values.push(item.value);
      } else if (item.label && item.value !== undefined) {
        labels.push(item.label);
        values.push(item.value);
      }
    });

    return {
      type: 'line',
      title,
      data: {
        labels,
        datasets: [{
          label: 'Valores',
          data: values,
          fill: false,
          tension: 0.1
        }]
      }
    };
  }

  /**
   * Formata dados para gráfico de barras
   * Formato: { labels: [], datasets: [{ label: '', data: [] }] }
   */
  private formatForBar(data: GraphDataItem[], title: string): GraphWithLabelsResult {
    const labels: string[] = [];
    const values: number[] = [];

    data.forEach(item => {
      if (item.date && item.value !== undefined) {
        labels.push(item.date);
        values.push(item.value);
      } else if (item.label && item.value !== undefined) {
        labels.push(item.label);
        values.push(item.value);
      }
    });

    return {
      type: 'bar',
      title,
      data: {
        labels,
        datasets: [{
          label: 'Valores',
          data: values
        }]
      }
    };
  }

  /**
   * Formata dados para gráfico de área
   * Formato: { labels: [], datasets: [{ label: '', data: [], fill: true }] }
   */
  private formatForArea(data: GraphDataItem[], title: string): GraphWithLabelsResult {
    const labels: string[] = [];
    const values: number[] = [];

    data.forEach(item => {
      if (item.date && item.value !== undefined) {
        labels.push(item.date);
        values.push(item.value);
      } else if (item.label && item.value !== undefined) {
        labels.push(item.label);
        values.push(item.value);
      }
    });

    return {
      type: 'area',
      title,
      data: {
        labels,
        datasets: [{
          label: 'Valores',
          data: values,
          fill: true,
          tension: 0.4
        }]
      }
    };
  }

  /**
   * Formata dados para gráfico de dispersão
   * Formato: { 
   *   datasets: [{ label: '', data: [{ x: number, y: number }] }],
   *   regression: { slope, intercept, r2, correlation, equation, linePoints }
   * }
   */
  private formatForScatter(data: GraphDataItem[], title: string): ScatterGraphResult {
    const points: Point[] = [];

    data.forEach((item, index) => {
      if (item.date && item.value !== undefined) {
        // Usa o índice como x e o valor como y
        points.push({
          x: index,
          y: item.value
        });
      } else if (item.label && item.value !== undefined) {
        // Tenta extrair número do label ou usa índice
        const xValue = parseFloat(item.label) || index;
        points.push({
          x: xValue,
          y: item.value
        });
      } else if (item.x !== undefined && item.y !== undefined) {
        // Se já vier no formato x, y
        points.push({
          x: item.x,
          y: item.y
        });
      }
    });

    // Calcular regressão linear
    const regression = calculateLinearRegression(points);
    let regressionLine: Point[] = [];
    
    if (regression) {
      regressionLine = generateRegressionLine(points, regression);
    }

    const result: ScatterGraphResult = {
      type: 'scatter',
      title,
      data: {
        datasets: [{
          label: 'Pontos',
          data: points,
          backgroundColor: 'rgba(102, 126, 234, 0.6)',
          borderColor: 'rgba(102, 126, 234, 1)',
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      }
    };

    // Adicionar regressão se disponível
    if (regression) {
      result.regression = {
        slope: regression.slope,
        intercept: regression.intercept,
        r2: regression.r2,
        correlation: regression.correlation,
        equation: regression.equation,
        linePoints: regressionLine // Pontos para desenhar a linha
      };
    }

    return result;
  }
}

