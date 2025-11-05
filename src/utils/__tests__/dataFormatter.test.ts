import { DataFormatter, GraphWithLabelsResult } from '../dataFormatter';
import { GraphType } from '../../domain/value-objects/GraphType';

describe('DataFormatter', () => {
  let formatter: DataFormatter;

  beforeEach(() => {
    formatter = new DataFormatter();
  });

  describe('formatForPie', () => {
    it('deve formatar dados corretamente para gráfico de pizza', () => {
      const data = [
        { label: 'Categoria A', value: 100 },
        { label: 'Categoria B', value: 200 },
        { label: 'Categoria C', value: 150 }
      ];

      const result = formatter['format'](data, GraphType.PIE, 'Teste Pizza') as GraphWithLabelsResult;

      expect(result.type).toBe('pie');
      expect(result.title).toBe('Teste Pizza');
      expect(result.data.labels).toEqual(['Categoria A', 'Categoria B', 'Categoria C']);
      expect(result.data.datasets[0].data).toEqual([100, 200, 150]);
    });

    it('deve formatar dados com datas para gráfico de pizza', () => {
      const data = [
        { date: '2024-01-01', value: 50 },
        { date: '2024-01-02', value: 75 }
      ];

      const result = formatter['format'](data, GraphType.PIE, 'Teste Pizza') as GraphWithLabelsResult;

      expect(result.data.labels).toEqual(['2024-01-01', '2024-01-02']);
      expect(result.data.datasets[0].data).toEqual([50, 75]);
    });
  });

  describe('formatForLine', () => {
    it('deve formatar dados corretamente para gráfico de linhas', () => {
      const data = [
        { date: '2024-01-01', value: 100 },
        { date: '2024-01-02', value: 150 },
        { date: '2024-01-03', value: 120 }
      ];

      const result = formatter['format'](data, GraphType.LINE, 'Teste Linhas') as GraphWithLabelsResult;

      expect(result.type).toBe('line');
      expect(result.title).toBe('Teste Linhas');
      expect(result.data.labels).toEqual(['2024-01-01', '2024-01-02', '2024-01-03']);
      expect(result.data.datasets[0].data).toEqual([100, 150, 120]);
      expect((result.data.datasets[0] as any).fill).toBe(false);
    });
  });

  describe('formatForBar', () => {
    it('deve formatar dados corretamente para gráfico de barras', () => {
      const data = [
        { label: 'Item A', value: 100 },
        { label: 'Item B', value: 200 }
      ];

      const result = formatter['format'](data, GraphType.BAR, 'Teste Barras') as GraphWithLabelsResult;

      expect(result.type).toBe('bar');
      expect(result.title).toBe('Teste Barras');
      expect(result.data.labels).toEqual(['Item A', 'Item B']);
      expect(result.data.datasets[0].data).toEqual([100, 200]);
    });
  });

  describe('formatForArea', () => {
    it('deve formatar dados corretamente para gráfico de área', () => {
      const data = [
        { date: '2024-01-01', value: 100 },
        { date: '2024-01-02', value: 150 }
      ];

      const result = formatter['format'](data, GraphType.AREA, 'Teste Área') as GraphWithLabelsResult;

      expect(result.type).toBe('area');
      expect(result.title).toBe('Teste Área');
      expect(result.data.labels).toEqual(['2024-01-01', '2024-01-02']);
      expect(result.data.datasets[0].data).toEqual([100, 150]);
      expect((result.data.datasets[0] as any).fill).toBe(true);
    });
  });

  describe('format - tipo inválido', () => {
    it('deve lançar erro para tipo de gráfico não suportado', () => {
      const data = [{ label: 'Test', value: 100 }];

      // TypeScript não permitirá passar um valor inválido, mas testamos a validação
      expect(() => {
        formatter['format'](data, 'invalid' as GraphType, 'Teste');
      }).toThrow('Tipo de gráfico não suportado: invalid');
    });
  });
});

