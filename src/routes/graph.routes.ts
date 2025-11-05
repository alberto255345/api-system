import { Router, Request, Response, NextFunction } from 'express';
import { body, query, validationResult } from 'express-validator';
import { GraphController } from '../controllers/graph.controller';
import { RevenueService } from '../services/revenue.service';
import { RentalService } from '../services/rental.service';
import { CategoryService } from '../services/category.service';
import { CustomerService } from '../services/customer.service';
import { FilmService } from '../services/film.service';
import { PaymentRepository } from '../infrastructure/repositories/PaymentRepository';
import { RentalRepository } from '../infrastructure/repositories/RentalRepository';
import { CategoryRepository } from '../infrastructure/repositories/CategoryRepository';
import { CustomerRepository } from '../infrastructure/repositories/CustomerRepository';
import { FilmRepository } from '../infrastructure/repositories/FilmRepository';
import { GraphType } from '../domain/value-objects/GraphType';
import { GroupingPeriod } from '../domain/value-objects/GroupingPeriod';

const router = Router();

// Inicializa repositórios
const paymentRepository = new PaymentRepository();
const rentalRepository = new RentalRepository();
const categoryRepository = new CategoryRepository();
const customerRepository = new CustomerRepository();
const filmRepository = new FilmRepository();

// Inicializa serviços com injeção de dependência
const revenueService = new RevenueService(paymentRepository);
const rentalService = new RentalService(rentalRepository);
const categoryService = new CategoryService(categoryRepository);
const customerService = new CustomerService(customerRepository);
const filmService = new FilmService(filmRepository);

// Inicializa controller com injeção de dependência
const graphController = new GraphController(
  revenueService,
  rentalService,
  categoryService,
  customerService,
  filmService
);

// Validação de datas
const dateValidation = [
  query('startDate')
    .notEmpty()
    .withMessage('startDate é obrigatório')
    .isISO8601()
    .withMessage('startDate deve estar no formato ISO8601 (YYYY-MM-DD)'),
  query('endDate')
    .notEmpty()
    .withMessage('endDate é obrigatório')
    .isISO8601()
    .withMessage('endDate deve estar no formato ISO8601 (YYYY-MM-DD)')
    .custom((value, { req }) => {
      const start = (req as Request).query?.startDate as string | undefined;
      if (!start) {
        throw new Error('startDate é obrigatório');
      }
      if (new Date(value) < new Date(start)) {
        throw new Error('endDate deve ser posterior a startDate');
      }
      return true;
    })
];

// Validação de tipo de gráfico usando enum
const graphTypeValidation = [
  query('type')
    .notEmpty()
    .withMessage('type é obrigatório')
    .isIn(Object.values(GraphType))
    .withMessage(`type deve ser um dos seguintes: ${Object.values(GraphType).join(', ')}`)
];

// Validação de categoria (opcional)
const categoryValidation = [
  query('category')
    .optional()
    .isString()
    .withMessage('category deve ser uma string')
    .trim()
    .notEmpty()
    .withMessage('category não pode estar vazia')
];

// Validação de período de agrupamento (opcional)
const periodValidation = [
  query('period')
    .optional()
    .isIn(Object.values(GroupingPeriod))
    .withMessage(`period deve ser um dos seguintes: ${Object.values(GroupingPeriod).join(', ')}`)
];

// Middleware de validação
const validate = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

/**
 * @swagger
 * /api/graphs/revenue:
 *   get:
 *     summary: Retorna dados de receita formatados para gráficos
 *     description: Filtra por categoria de filme se o parâmetro category for fornecido. Suporta agrupamento por período (day, week, month, year)
 *     tags: [Gráficos]
 *     parameters:
 *       - $ref: '#/components/parameters/startDate'
 *       - $ref: '#/components/parameters/endDate'
 *       - $ref: '#/components/parameters/graphType'
 *       - $ref: '#/components/parameters/category'
 *       - $ref: '#/components/parameters/period'
 *     responses:
 *       200:
 *         description: Dados de receita formatados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraphData'
 *       400:
 *         description: Erro de validação nos parâmetros
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/revenue', dateValidation, graphTypeValidation, categoryValidation, periodValidation, validate, (req: Request, res: Response) => {
  graphController.getRevenueData(req, res);
});

/**
 * @swagger
 * /api/graphs/rentals:
 *   get:
 *     summary: Retorna dados de aluguéis formatados para gráficos
 *     description: Filtra por categoria de filme se o parâmetro category for fornecido. Suporta agrupamento por período (day, week, month, year)
 *     tags: [Gráficos]
 *     parameters:
 *       - $ref: '#/components/parameters/startDate'
 *       - $ref: '#/components/parameters/endDate'
 *       - $ref: '#/components/parameters/graphType'
 *       - $ref: '#/components/parameters/category'
 *       - $ref: '#/components/parameters/period'
 *     responses:
 *       200:
 *         description: Dados de aluguéis formatados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraphData'
 *       400:
 *         description: Erro de validação nos parâmetros
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/rentals', dateValidation, graphTypeValidation, categoryValidation, periodValidation, validate, (req: Request, res: Response) => {
  graphController.getRentalsData(req, res);
});

/**
 * @swagger
 * /api/graphs/categories:
 *   get:
 *     summary: Retorna dados de receita por categoria de filmes formatados para gráficos
 *     tags: [Gráficos]
 *     parameters:
 *       - $ref: '#/components/parameters/startDate'
 *       - $ref: '#/components/parameters/endDate'
 *       - $ref: '#/components/parameters/graphType'
 *     responses:
 *       200:
 *         description: Dados de categorias formatados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraphData'
 *       400:
 *         description: Erro de validação nos parâmetros
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/categories', dateValidation, graphTypeValidation, validate, (req: Request, res: Response) => {
  graphController.getCategoriesData(req, res);
});

/**
 * @swagger
 * /api/graphs/customers:
 *   get:
 *     summary: Retorna dados de novos clientes formatados para gráficos
 *     description: Suporta agrupamento por período (day, week, month, year) para visualizar a distribuição de novos clientes ao longo do tempo
 *     tags: [Gráficos]
 *     parameters:
 *       - $ref: '#/components/parameters/startDate'
 *       - $ref: '#/components/parameters/endDate'
 *       - $ref: '#/components/parameters/graphType'
 *       - $ref: '#/components/parameters/period'
 *     responses:
 *       200:
 *         description: Dados de clientes formatados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraphData'
 *       400:
 *         description: Erro de validação nos parâmetros
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/customers', dateValidation, graphTypeValidation, periodValidation, validate, (req: Request, res: Response) => {
  graphController.getCustomersData(req, res);
});

/**
 * @swagger
 * /api/graphs/categories/list:
 *   get:
 *     summary: Retorna lista de todas as categorias disponíveis
 *     description: Lista todas as categorias de filmes cadastradas no banco de dados
 *     tags: [Gráficos]
 *     responses:
 *       200:
 *         description: Lista de categorias retornada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 categories:
 *                   type: array
 *                   items:
 *                     type: string
 *                   example: ["Action", "Animation", "Children", "Comedy", "Drama"]
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/categories/list', (req: Request, res: Response) => {
  graphController.getAllCategories(req, res);
});

/**
 * @swagger
 * /api/graphs/films:
 *   get:
 *     summary: Retorna dados de filmes mais alugados formatados para gráficos
 *     description: Filtra por categoria de filme se o parâmetro category for fornecido. Suporta agrupamento por período (day, week, month, year)
 *     tags: [Gráficos]
 *     parameters:
 *       - $ref: '#/components/parameters/startDate'
 *       - $ref: '#/components/parameters/endDate'
 *       - $ref: '#/components/parameters/graphType'
 *       - $ref: '#/components/parameters/limit'
 *       - $ref: '#/components/parameters/category'
 *       - $ref: '#/components/parameters/period'
 *     responses:
 *       200:
 *         description: Dados de filmes formatados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GraphData'
 *       400:
 *         description: Erro de validação nos parâmetros
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       500:
 *         description: Erro interno do servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get(
  '/films',
  dateValidation,
  graphTypeValidation,
  categoryValidation,
  periodValidation,
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit deve ser um número entre 1 e 100'),
  validate,
  (req: Request, res: Response) => {
    graphController.getFilmsData(req, res);
  }
);

export { router as graphRoutes };

