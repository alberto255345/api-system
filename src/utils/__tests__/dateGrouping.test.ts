import { groupByDate } from '../dateGrouping';
import { GroupingPeriod } from '../../domain/value-objects/GroupingPeriod';

describe('dateGrouping', () => {
  describe('groupByDate', () => {
    describe('Agrupamento por dia (DAY)', () => {
      it('deve agrupar dados por dia', () => {
        const items = [
          { date: new Date('2024-01-01'), value: 10 },
          { date: new Date('2024-01-01'), value: 5 },
          { date: new Date('2024-01-02'), value: 20 }
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.DAY
        );

        expect(result).toHaveLength(2);
        expect(result.find(r => r.date === '2024-01-01')?.value).toBe(15);
        expect(result.find(r => r.date === '2024-01-02')?.value).toBe(20);
      });

      it('deve preencher dias vazios entre startDate e endDate', () => {
        const items = [
          { date: new Date('2024-01-01'), value: 10 },
          { date: new Date('2024-01-03'), value: 20 }
        ];

        const startDate = new Date('2024-01-01');
        const endDate = new Date('2024-01-05');

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.DAY,
          startDate,
          endDate
        );

        expect(result).toHaveLength(5);
        expect(result[0].date).toBe('2024-01-01');
        expect(result[0].value).toBe(10);
        expect(result[1].date).toBe('2024-01-02');
        expect(result[1].value).toBe(0);
        expect(result[2].date).toBe('2024-01-03');
        expect(result[2].value).toBe(20);
        expect(result[3].date).toBe('2024-01-04');
        expect(result[3].value).toBe(0);
        expect(result[4].date).toBe('2024-01-05');
        expect(result[4].value).toBe(0);
      });

      it('deve contar itens quando isCounter é true', () => {
        const items = [
          { date: new Date('2024-01-01') },
          { date: new Date('2024-01-01') },
          { date: new Date('2024-01-02') }
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          () => 1,
          true,
          GroupingPeriod.DAY
        );

        expect(result.find(r => r.date === '2024-01-01')?.value).toBe(2);
        expect(result.find(r => r.date === '2024-01-02')?.value).toBe(1);
      });
    });

    describe('Agrupamento por mês (MONTH)', () => {
      it('deve agrupar dados por mês', () => {
        const items = [
          { date: new Date('2024-01-15'), value: 10 },
          { date: new Date('2024-01-20'), value: 5 },
          { date: new Date('2024-02-10'), value: 20 }
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.MONTH
        );

        expect(result).toHaveLength(2);
        expect(result.find(r => r.date === '2024-01')?.value).toBe(15);
        expect(result.find(r => r.date === '2024-02')?.value).toBe(20);
      });

      it('deve preencher meses vazios entre startDate e endDate', () => {
        const items = [
          { date: new Date('2024-01-15'), value: 10 },
          { date: new Date('2024-03-20'), value: 20 }
        ];

        const startDate = new Date('2024-01-01');
        const endDate = new Date('2024-04-30');

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.MONTH,
          startDate,
          endDate
        );

        expect(result).toHaveLength(4);
        expect(result[0].date).toBe('2024-01');
        expect(result[0].value).toBe(10);
        expect(result[1].date).toBe('2024-02');
        expect(result[1].value).toBe(0);
        expect(result[2].date).toBe('2024-03');
        expect(result[2].value).toBe(20);
        expect(result[3].date).toBe('2024-04');
        expect(result[3].value).toBe(0);
      });
    });

    describe('Agrupamento por ano (YEAR)', () => {
      it('deve agrupar dados por ano', () => {
        const items = [
          { date: new Date('2024-01-15'), value: 10 },
          { date: new Date('2024-06-20'), value: 5 },
          { date: new Date('2025-03-10'), value: 20 }
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.YEAR
        );

        expect(result).toHaveLength(2);
        expect(result.find(r => r.date === '2024')?.value).toBe(15);
        expect(result.find(r => r.date === '2025')?.value).toBe(20);
      });

      it('deve preencher anos vazios entre startDate e endDate', () => {
        const items = [
          { date: new Date('2024-06-15'), value: 10 },
          { date: new Date('2026-03-20'), value: 20 }
        ];

        const startDate = new Date('2024-01-01');
        const endDate = new Date('2027-12-31');

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.YEAR,
          startDate,
          endDate
        );

        expect(result).toHaveLength(4);
        expect(result[0].date).toBe('2024');
        expect(result[0].value).toBe(10);
        expect(result[1].date).toBe('2025');
        expect(result[1].value).toBe(0);
        expect(result[2].date).toBe('2026');
        expect(result[2].value).toBe(20);
        expect(result[3].date).toBe('2027');
        expect(result[3].value).toBe(0);
      });
    });

    describe('Agrupamento por semana (WEEK)', () => {
      it('deve agrupar dados por semana', () => {
        const items = [
          { date: new Date('2024-01-01'), value: 10 }, // Segunda-feira
          { date: new Date('2024-01-03'), value: 5 },  // Quarta-feira (mesma semana)
          { date: new Date('2024-01-08'), value: 20 }  // Segunda-feira seguinte
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.WEEK
        );

        expect(result.length).toBeGreaterThan(0);
        // Verifica que os dados foram agrupados
        expect(result.every(r => r.date.match(/^\d{4}-W\d{2}$/))).toBe(true);
      });
    });

    describe('Tratamento de datas como string', () => {
      it('deve aceitar datas como string ISO', () => {
        const items = [
          { date: '2024-01-01', value: 10 },
          { date: '2024-01-02', value: 20 }
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.DAY
        );

        expect(result).toHaveLength(2);
        expect(result.find(r => r.date === '2024-01-01')?.value).toBe(10);
      });
    });

    describe('Casos especiais', () => {
      it('deve retornar array vazio quando não há itens', () => {
        const result = groupByDate(
          [],
          (item: any) => item.date,
          (item: any) => item.value,
          false,
          GroupingPeriod.DAY
        );

        expect(result).toEqual([]);
      });

      it('deve ordenar resultados por data quando não há startDate/endDate', () => {
        const items = [
          { date: new Date('2024-01-03'), value: 10 },
          { date: new Date('2024-01-01'), value: 5 },
          { date: new Date('2024-01-02'), value: 20 }
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value,
          false,
          GroupingPeriod.DAY
        );

        expect(result[0].date).toBe('2024-01-01');
        expect(result[1].date).toBe('2024-01-02');
        expect(result[2].date).toBe('2024-01-03');
      });

      it('deve usar day como período padrão', () => {
        const items = [
          { date: new Date('2024-01-01'), value: 10 },
          { date: new Date('2024-01-02'), value: 20 }
        ];

        const result = groupByDate(
          items,
          (item) => item.date,
          (item) => item.value
        );

        expect(result.find(r => r.date === '2024-01-01')?.value).toBe(10);
        expect(result.find(r => r.date === '2024-01-02')?.value).toBe(20);
      });
    });
  });
});

