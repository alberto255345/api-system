import request from 'supertest';
import express from 'express';
import { graphRoutes } from '../graph.routes';

const app = express();
app.use(express.json());
app.use('/api/graphs', graphRoutes);

describe('Graph Routes', () => {
  describe('GET /api/graphs/revenue', () => {
    it('deve retornar 400 se startDate não for fornecido', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ endDate: '2024-12-31', type: 'line' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se endDate não for fornecido', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', type: 'line' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se type não for fornecido', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se type for inválido', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se endDate for anterior a startDate', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-12-31', endDate: '2024-01-01', type: 'line' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se startDate não estiver no formato ISO8601', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '01-01-2024', endDate: '2024-12-31', type: 'line' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se endDate não estiver no formato ISO8601', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '31-12-2024', type: 'line' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se period for inválido', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'line', period: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve aceitar period válido', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'line', period: 'month' });

      // Pode retornar 200 (sucesso) ou 500 (erro de banco em ambiente de teste), mas não 400 de validação
      expect([200, 500]).toContain(response.status);
    });

    it('deve retornar 400 se category for string vazia', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'line', category: '   ' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve aceitar category válida', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'line', category: 'Action' });

      // Pode retornar 200 ou 500, mas não 400 de validação
      expect([200, 500]).toContain(response.status);
    });
  });

  describe('GET /api/graphs/rentals', () => {
    it('deve retornar 400 se period for inválido', async () => {
      const response = await request(app)
        .get('/api/graphs/rentals')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'bar', period: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve aceitar period válido', async () => {
      const response = await request(app)
        .get('/api/graphs/rentals')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'bar', period: 'week' });

      expect([200, 500]).toContain(response.status);
    });
  });

  describe('GET /api/graphs/customers', () => {
    it('deve retornar 400 se period for inválido', async () => {
      const response = await request(app)
        .get('/api/graphs/customers')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'line', period: 'invalid' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve aceitar todos os valores válidos de period', async () => {
      const periods = ['day', 'week', 'month', 'year'];
      
      for (const period of periods) {
        const response = await request(app)
          .get('/api/graphs/customers')
          .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'line', period });

        expect([200, 500]).toContain(response.status);
      }
    });
  });

  describe('GET /api/graphs/films', () => {
    it('deve retornar 400 se limit for menor que 1', async () => {
      const response = await request(app)
        .get('/api/graphs/films')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'bar', limit: 0 });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se limit for maior que 100', async () => {
      const response = await request(app)
        .get('/api/graphs/films')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'bar', limit: 101 });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se limit não for um número', async () => {
      const response = await request(app)
        .get('/api/graphs/films')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'bar', limit: 'abc' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve aceitar period válido', async () => {
      const response = await request(app)
        .get('/api/graphs/films')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'bar', limit: 10, period: 'month' });

      expect([200, 500]).toContain(response.status);
    });

    it('deve aceitar category válida', async () => {
      const response = await request(app)
        .get('/api/graphs/films')
        .query({ startDate: '2024-01-01', endDate: '2024-12-31', type: 'bar', limit: 10, category: 'Action' });

      expect([200, 500]).toContain(response.status);
    });
  });

  describe('Edge cases de datas', () => {
    it('deve aceitar startDate igual a endDate', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '2024-01-01', type: 'line' });

      expect([200, 500]).toContain(response.status);
    });

    it('deve retornar 400 se startDate for string vazia', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '', endDate: '2024-12-31', type: 'line' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });

    it('deve retornar 400 se endDate for string vazia', async () => {
      const response = await request(app)
        .get('/api/graphs/revenue')
        .query({ startDate: '2024-01-01', endDate: '', type: 'line' });

      expect(response.status).toBe(400);
      expect(response.body.errors).toBeDefined();
    });
  });
});

