# API RESTful Dinâmica para Dashboard

API RESTful desenvolvida em Node.js e TypeScript para fornecer dados dinâmicos formatados para diferentes tipos de gráficos em dashboards. Utiliza Prisma ORM e MySQL com o dataset Sakila.

O Sakila é o banco de dados de exemplo oficial do MySQL que simula a operação de uma locadora de filmes. Ele traz entidades como `film`, `actor`, `customer`, `rental`, `payment` e `store`, além de relacionamentos e dados reais de amostra. Isso permite testar consultas complexas envolvendo inventário, faturamento, catálogo de filmes e desempenho de funcionários sem precisar montar um dataset próprio.

## 🚀 Características

- ✅ API dinâmica que se adapta ao tipo de gráfico solicitado
- ✅ Suporte para múltiplos tipos de gráficos (pizza, linhas, barras, área, dispersão)
- ✅ Filtros de data obrigatórios em todas as rotas
- ✅ Formato de dados otimizado para cada tipo de gráfico
- ✅ Testes unitários e de integração
- ✅ Documentação completa da API usando Swagger
- ✅ Usa o dataset Sakila (MySQL oficial)

## 📋 Pré-requisitos

- Node.js (versão 18 ou superior)
- MySQL (versão 8.0 ou superior)
- npm ou yarn
- Docker (se optar por esse caminho)

## 🛠️ Instalação

### Local

#### 1. Clone o repositório

```bash
git clone <url-do-repositorio>
cd api-system
```

#### 2. Instale as dependências

```bash
npm install
```

#### 3. Configure o banco de dados MySQL

##### Instalar o dataset Sakila

```bash
# Baixar o dataset Sakila
wget https://downloads.mysql.com/docs/sakila-db.zip

# Extrair o arquivo
unzip sakila-db.zip

# Importar o schema
mysql -u root -p < sakila-schema.sql

# Importar os dados
mysql -u root -p < sakila-data.sql
```

##### Configurar a conexão

Crie um arquivo `.env` na raiz do projeto:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais do MySQL:

```env
DATABASE_URL="mysql://usuario:senha@localhost:3306/sakila"
PORT=3000
NODE_ENV=development
```

#### 4. Configure o Prisma

```bash
# Gerar o cliente Prisma
npm run prisma:generate

# (Opcional) Executar migrações se necessário
npm run prisma:migrate
```

### Usando Docker

#### 1. Prepare as variáveis de ambiente

Se quiser personalizar o ambiente (não obrigatório), crie um arquivo `.env` na raiz com as credenciais desejadas. O `docker-compose.yml` já usa credenciais internas (`rootpassword` para o MySQL e `mysql://root:rootpassword@db:3306/sakila` para a API), então nenhum passo adicional é necessário para subir o ambiente padrão.

#### 2. Construa e suba os containers

```bash
docker compose up -d --build
```

O Compose irá:
- construir a imagem do MySQL e carregar o dataset Sakila automaticamente;
- buildar a API em modo produção;
- buildar o frontend Symfony e configurar o Nginx como reverse proxy.

#### 3. Acompanhe o healthcheck e logs (opcional)

```bash
docker compose ps
docker compose logs -f api
```

#### 4. Acesse os serviços

- Frontend: `http://localhost:8082/`
- API via Nginx: `http://localhost:8082/api`
- Healthcheck: `http://localhost:8082/api/health`

#### 5. Encerrar o ambiente

```bash
docker compose down -v
```

Isso remove containers, redes e volumes (inclusive o volume com o dataset Sakila).

## 🏃 Executando a API

### Modo de desenvolvimento

```bash
npm run dev
```

A API estará disponível em `http://localhost:3000`. Se estiver rodando o frontend ou o reverse proxy do Docker em paralelo, você também pode acessá-la via Nginx em `http://localhost:8082/api`.

### Modo de produção

```bash
# Compilar o TypeScript
npm run build

# Executar
npm start
```

## 🧪 Testes

### Executar todos os testes

```bash
npm test
```

### Executar testes em modo watch

```bash
npm run test:watch
```

### Executar testes com cobertura

```bash
npm run test:coverage
```

Os relatórios de cobertura serão gerados na pasta `coverage/`.

## 📚 Documentação da API

A documentação completa da API está disponível em [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

### Swagger UI

- Interface interativa gerada automaticamente via Swagger, acessível em tempo de execução.
- Quando rodando localmente: `http://localhost:3000/api-docs`
- Quando rodando via Docker/Nginx: `http://localhost:8082/api-docs`
- O documento OpenAPI é montado a partir dos comentários `@swagger` nas rotas Express (`src/routes/*.ts`) via `swagger-jsdoc` (`src/config/swagger.ts`).
- As opções de servidor na documentação incluem URLs para acesso direto (`localhost:3000`), via Nginx (`localhost:8082`) e contexto interno do Docker (`api:3000`).

### Endpoints Principais

#### 1. Receita por Período
```
GET /api/graphs/revenue?startDate=2024-01-01&endDate=2024-12-31&type=line
```

#### 2. Aluguéis por Período
```
GET /api/graphs/rentals?startDate=2024-01-01&endDate=2024-12-31&type=bar
```

#### 3. Receita por Categoria
```
GET /api/graphs/categories?startDate=2024-01-01&endDate=2024-12-31&type=pie
```

#### 4. Novos Clientes por Período
```
GET /api/graphs/customers?startDate=2024-01-01&endDate=2024-12-31&type=area
```

#### 5. Filmes Mais Alugados
```
GET /api/graphs/films?startDate=2024-01-01&endDate=2024-12-31&type=bar&limit=10
```

#### 6. Health Check
```
GET /health
```

### Parâmetros Obrigatórios

Todos os endpoints (exceto `/health`) requerem:

- `startDate` (YYYY-MM-DD): Data de início do período
- `endDate` (YYYY-MM-DD): Data de fim do período
- `type` (pie|line|bar|area): Tipo de gráfico desejado

### Exemplo de Uso

```bash
# Receita por período - Gráfico de linhas
curl "http://{{url}}/api/graphs/revenue?startDate=2024-01-01&endDate=2024-12-31&type=line"

# Filmes mais alugados - Gráfico de barras
curl "http://{{url}}/api/graphs/films?startDate=2024-01-01&endDate=2024-12-31&type=bar&limit=5"

# Receita por categoria - Gráfico de pizza
curl "http://{{url}}/api/graphs/categories?startDate=2024-01-01&endDate=2024-12-31&type=pie"
```
> substitua `{{url}}` por `localhost:3000` quando estiver rodando localmente ou por `localhost:8082` se acessar via Nginx no ambiente Docker.

## 📁 Estrutura do Projeto

```
api-system/
├── src/
│   ├── config/               # Configurações (Swagger, validações, etc.)
│   ├── controllers/          # Controladores da API
│   │   └── __tests__/        # Testes dos controladores
│   ├── domain/               # Objetos de domínio e tipagens
│   │   ├── interfaces/
│   │   ├── types/
│   │   └── value-objects/
│   ├── infrastructure/       # Repositórios de dados
│   │   └── repositories/
│   ├── middleware/           # Middlewares Express
│   ├── routes/               # Definição de rotas
│   │   └── __tests__/        # Testes de rotas
│   ├── services/             # Lógica de negócio
│   │   └── __tests__/        # Testes dos serviços
│   ├── utils/                # Utilitários e helpers
│   │   └── __tests__/        # Testes utilitários
│   └── index.ts              # Ponto de entrada da API
├── prisma/
│   └── schema.prisma         # Schema do Prisma para o Sakila
├── frontend/                 # Aplicação Symfony (dashboard)
├── mysql/
│   └── Dockerfile            # MySQL + dataset Sakila
├── nginx/
│   └── nginx.conf            # Reverse proxy para frontend e API
├── API_DOCUMENTATION.md      # Documentação detalhada dos endpoints
├── EXAMPLES.md               # Exemplos de consumo da API
├── TESTING.md                # Estratégia e instruções de testes
├── docker-compose.yml        # Orquestração Docker (API + frontend + DB)
├── Dockerfile                # Build da API Node.js
├── jest.config.js            # Configuração do Jest
├── tsconfig.json             # Configuração do TypeScript
├── package.json
└── README.md                 # Este arquivo
```

*Os diretórios `dist/` (build) e `coverage/` (relatórios de testes) são gerados após os respectivos comandos.*

## 🔧 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev              # Executa em modo desenvolvimento com hot-reload

# Produção
npm run build           # Compila o TypeScript
npm start               # Executa a versão compilada

# Testes
npm test                # Executa todos os testes
npm run test:watch      # Executa testes em modo watch
npm run test:coverage   # Executa testes com cobertura

# Prisma
npm run prisma:generate # Gera o cliente Prisma
npm run prisma:migrate  # Executa migrações
npm run prisma:studio   # Abre o Prisma Studio
```

## 📊 Tipos de Gráficos Suportados

### Pie (Pizza)
Formato otimizado para gráficos de pizza, com arrays de labels e valores.

### Line (Linhas)
Formato otimizado para gráficos de linhas temporais, com dados ordenados por data.

### Bar (Barras)
Formato otimizado para gráficos de barras, ideal para comparações.

### Area (Área)
Formato otimizado para gráficos de área, com preenchimento e tensão configuráveis.

## 🧩 Integração com Bibliotecas de Gráficos

Os dados retornados pela API são compatíveis com bibliotecas populares:

- **Chart.js**: Compatível diretamente
- **D3.js**: Requer transformação mínima
- **Recharts**: Compatível diretamente
- **Plotly.js**: Requer transformação mínima

### Exemplo com Chart.js

```javascript
fetch('http://localhost:3000/api/graphs/revenue?startDate=2024-01-01&endDate=2024-12-31&type=line')
  .then(response => response.json())
  .then(apiData => {
    const ctx = document.getElementById('myChart').getContext('2d');
    new Chart(ctx, {
      type: apiData.type,
      data: apiData.data,
      options: {
        responsive: true,
        plugins: {
          title: {
            display: true,
            text: apiData.title
          }
        }
      }
    });
  });
```

## 🐛 Troubleshooting

### Erro de conexão com o banco de dados

- Verifique se o MySQL está rodando
- Confirme as credenciais no arquivo `.env`
- Verifique se o banco de dados `sakila` existe

### Erro ao executar testes

- Certifique-se de que todas as dependências estão instaladas: `npm install`
- Verifique se o Prisma Client foi gerado: `npm run prisma:generate`

### Erro de compilação TypeScript

- Verifique se há erros de sintaxe nos arquivos TypeScript
- Execute `npm run build` para ver erros detalhados

## 📝 Licença

Este projeto está sob a licença ISC.

## 👤 Autor

Desenvolvido como parte de um teste técnico.

## 🤝 Contribuindo

Este é um projeto de teste técnico. Para melhorias ou correções, por favor, abra uma issue ou pull request.

---

## 📞 Suporte

Para dúvidas ou problemas, consulte a [documentação completa da API](./API_DOCUMENTATION.md) ou verifique os exemplos de uso acima.

## 🌐 Frontend (PHP Symfony em Docker) + Nginx Reverse Proxy

Um frontend moderno em Symfony está disponível em `frontend/`, servindo páginas Twig e renderizando gráficos interativos com Chart.js. O sistema usa Nginx como reverse proxy para unificar frontend e API em um único domínio.

### Arquitetura com Docker Compose

```
┌─────────────┐
│   Nginx     │ :8082 (reverse proxy)
│  (Port 80)  │
└──────┬──────┘
       │
       ├───► Frontend (Symfony) :80
       │
       └───► API (Node.js) :3000
```

### Funcionalidades do Frontend

- **Design moderno** com gradientes, glassmorphism e animações suaves
- **Gráficos interativos** usando Chart.js (line, bar, area, pie)
- **Filtros de data** com validação
- **Totais por gráfico** para comparação de valores
- **Indicadores de loading** durante requisições
- **Responsivo** para mobile e desktop

### Alterar o período e tipo de gráfico

No topo da página há um formulário para alterar:
- `startDate`: Data inicial (padrão: 2005-01-01)
- `endDate`: Data final (padrão: 2006-02-14 - data mais recente do banco)
- `type`: Tipo de gráfico (line, bar, area, pie)

Os gráficos atualizam automaticamente via chamadas à API através do Nginx.

### Estrutura do frontend

```
frontend/
├── Dockerfile                      # Imagem php:8.2-apache com Composer e Symfony
├── .dockerignore
├── src/
│   └── Controller/
│       └── DashboardController.php # Controller principal
├── templates/
│   ├── base.html.twig              # Template base
│   └── dashboard/
│       └── index.html.twig         # Dashboard com gráficos e filtros
└── public/
    ├── index.php                   # Entry point do Symfony
    └── .htaccess                   # Configuração Apache

nginx/
├── Dockerfile                      # Imagem Nginx Alpine
└── nginx.conf                      # Configuração do reverse proxy
```

### Benefícios do Nginx

- **Sem CORS**: Frontend e API no mesmo domínio
- **URLs relativas**: `/api` resolve automaticamente para a API
- **Performance**: Proxy reverso otimizado
- **Simplicidade**: Um único ponto de entrada

