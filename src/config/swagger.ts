import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API System - Dashboard de Gráficos',
      version: '1.0.0',
      description: 'API RESTful dinâmica para dashboard com suporte a múltiplos tipos de gráficos. Fornece dados formatados do banco de dados Sakila para visualização em gráficos.',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:8082',
        description: 'Servidor de Desenvolvimento (Docker/Nginx)',
      },
      {
        url: '/api',
        description: 'Servidor de Desenvolvimento (Relativo - Nginx)',
      },
      {
        url: 'http://localhost:3000',
        description: 'Servidor de Desenvolvimento (API Direta)',
      },
      {
        url: 'http://api:3000',
        description: 'Servidor Docker (interno)',
      },
    ],
    components: {
      schemas: {
        GraphData: {
          type: 'object',
          properties: {
            type: {
              type: 'string',
              enum: ['pie', 'line', 'bar', 'area', 'scatter'],
              description: 'Tipo de gráfico',
            },
            title: {
              type: 'string',
              description: 'Título do gráfico',
            },
            data: {
              type: 'object',
              description: 'Dados formatados para o gráfico',
              properties: {
                labels: {
                  type: 'array',
                  items: {
                    type: 'string',
                  },
                  description: 'Labels para gráficos com labels (pie, line, bar, area)',
                },
                datasets: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      label: {
                        type: 'string',
                      },
                      data: {
                        oneOf: [
                          {
                            type: 'array',
                            items: {
                              type: 'number',
                            },
                          },
                          {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                x: {
                                  type: 'number',
                                },
                                y: {
                                  type: 'number',
                                },
                              },
                            },
                          },
                        ],
                      },
                      fill: {
                        type: 'boolean',
                      },
                      tension: {
                        type: 'number',
                      },
                    },
                  },
                },
              },
            },
            regression: {
              type: 'object',
              description: 'Dados de regressão linear (apenas para scatter)',
              properties: {
                slope: {
                  type: 'number',
                },
                intercept: {
                  type: 'number',
                },
                r2: {
                  type: 'number',
                },
                correlation: {
                  type: 'number',
                },
                equation: {
                  type: 'string',
                },
                linePoints: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      x: {
                        type: 'number',
                      },
                      y: {
                        type: 'number',
                      },
                    },
                  },
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Mensagem de erro',
            },
            message: {
              type: 'string',
              description: 'Detalhes adicionais (apenas em desenvolvimento)',
            },
          },
        },
        ValidationError: {
          type: 'object',
          properties: {
            errors: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                  },
                  msg: {
                    type: 'string',
                  },
                  path: {
                    type: 'string',
                  },
                  location: {
                    type: 'string',
                  },
                },
              },
            },
          },
        },
      },
      parameters: {
        startDate: {
          name: 'startDate',
          in: 'query',
          required: true,
          description: 'Data de início no formato ISO8601 (YYYY-MM-DD)',
          schema: {
            type: 'string',
            format: 'date',
            example: '2005-01-01',
          },
        },
        endDate: {
          name: 'endDate',
          in: 'query',
          required: true,
          description: 'Data de fim no formato ISO8601 (YYYY-MM-DD). Deve ser posterior ou igual a startDate.',
          schema: {
            type: 'string',
            format: 'date',
            example: '2006-02-14',
          },
        },
        graphType: {
          name: 'type',
          in: 'query',
          required: true,
          description: 'Tipo de gráfico',
          schema: {
            type: 'string',
            enum: ['pie', 'line', 'bar', 'area', 'scatter'],
            example: 'line',
          },
        },
        limit: {
          name: 'limit',
          in: 'query',
          required: false,
          description: 'Limite de resultados (apenas para /films)',
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10,
            example: 10,
          },
        },
        category: {
          name: 'category',
          in: 'query',
          required: false,
          description: 'Nome da categoria de filme para filtrar os dados (ex: Action, Comedy, Drama)',
          schema: {
            type: 'string',
            example: 'Action',
          },
        },
        period: {
          name: 'period',
          in: 'query',
          required: false,
          description: 'Período de agrupamento dos dados: day (dia), week (semana), month (mês) ou year (ano). Padrão: day',
          schema: {
            type: 'string',
            enum: ['day', 'week', 'month', 'year'],
            default: 'day',
            example: 'month',
          },
        },
      },
    },
    tags: [
      {
        name: 'Gráficos',
        description: 'Endpoints para obter dados formatados para gráficos',
      },
      {
        name: 'Testes',
        description: 'Endpoints relacionados à execução de testes',
      },
      {
        name: 'Health',
        description: 'Endpoints de verificação de saúde da API',
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/index.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);

