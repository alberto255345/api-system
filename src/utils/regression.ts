/**
 * Utilitário para cálculos de regressão linear
 */

export interface RegressionResult {
  slope: number;        // b (inclinação)
  intercept: number;    // a (intercepto)
  r2: number;           // R² (coeficiente de determinação)
  correlation: number;   // r (correlação de Pearson)
  equation: string;     // Equação formatada: y = a + bx
}

export interface Point {
  x: number;
  y: number;
}

/**
 * Calcula regressão linear por mínimos quadrados (OLS)
 * @param points Array de pontos {x, y}
 * @returns Resultado da regressão ou null se não houver pontos suficientes
 */
export function calculateLinearRegression(points: Point[]): RegressionResult | null {
  if (!points || points.length < 2) {
    return null;
  }

  const n = points.length;
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;

  points.forEach(point => {
    const x = point.x;
    const y = point.y;
    sumX += x;
    sumY += y;
    sumXY += x * y;
    sumX2 += x * x;
    sumY2 += y * y;
  });

  // Cálculo da inclinação (b) e intercepto (a)
  const denominator = n * sumX2 - sumX * sumX;
  if (denominator === 0) {
    return null; // Evita divisão por zero
  }

  const slope = (n * sumXY - sumX * sumY) / denominator;
  const intercept = (sumY - slope * sumX) / n;

  // Médias
  const meanX = sumX / n;
  const meanY = sumY / n;

  // Cálculo do R² (coeficiente de determinação)
  let ssRes = 0; // Soma dos quadrados dos resíduos
  let ssTot = 0; // Soma total dos quadrados

  points.forEach(point => {
    const predictedY = slope * point.x + intercept;
    ssRes += Math.pow(point.y - predictedY, 2);
    ssTot += Math.pow(point.y - meanY, 2);
  });

  const r2 = ssTot === 0 ? 0 : 1 - (ssRes / ssTot);

  // Cálculo da correlação (r) - Coeficiente de correlação de Pearson
  const numerator = n * sumXY - sumX * sumY;
  const denominatorCorr = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  const correlation = denominatorCorr === 0 ? 0 : numerator / denominatorCorr;

  // Formatar equação
  const equation = `y = ${intercept.toFixed(2)} + ${slope.toFixed(2)}x`;

  return {
    slope,
    intercept,
    r2,
    correlation,
    equation
  };
}

/**
 * Gera pontos da linha de regressão para plotar
 * @param points Array de pontos originais
 * @param regression Resultado da regressão
 * @returns Array com dois pontos (min e max) para desenhar a linha
 */
export function generateRegressionLine(points: Point[], regression: RegressionResult): Point[] {
  if (!points || points.length === 0 || !regression) {
    return [];
  }

  const minX = Math.min(...points.map(p => p.x));
  const maxX = Math.max(...points.map(p => p.x));
  
  return [
    { x: minX, y: regression.slope * minX + regression.intercept },
    { x: maxX, y: regression.slope * maxX + regression.intercept }
  ];
}

