import { Router, Request, Response } from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';

const router = Router();
const execAsync = promisify(exec);

/**
 * @swagger
 * /api/tests:
 *   get:
 *     summary: Executa os testes unitários e de integração
 *     description: Executa todos os testes Jest e retorna os resultados formatados
 *     tags: [Testes]
 *     responses:
 *       200:
 *         description: Testes executados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   description: Indica se todos os testes passaram
 *                 summary:
 *                   type: object
 *                   properties:
 *                     numTotalTests:
 *                       type: number
 *                     numPassedTests:
 *                       type: number
 *                     numFailedTests:
 *                       type: number
 *                     numPendingTests:
 *                       type: number
 *                     numTodoTests:
 *                       type: number
 *                 tests:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       file:
 *                         type: string
 *                       status:
 *                         type: string
 *                       message:
 *                         type: string
 *                       assertionResults:
 *                         type: array
 *                         items:
 *                           type: object
 *                 output:
 *                   type: string
 *                   description: Saída completa dos testes
 *       500:
 *         description: Erro ao executar testes
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 error:
 *                   type: string
 *                 output:
 *                   type: string
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const projectRoot = path.resolve(__dirname, '../..');
    const jestPath = path.join(projectRoot, 'node_modules', '.bin', 'jest');
    
    // Verifica se jest está disponível
    try {
      await execAsync(`test -f "${jestPath}" || test -f "${jestPath}.cmd"`);
    } catch {
      return res.status(500).json({
        success: false,
        error: 'Jest não encontrado. Execute: npm install',
        output: ''
      });
    }

        // Executa os testes com saída JSON
        // Usa npx jest diretamente e especifica o diretório dos testes
        const command = `cd "${projectRoot}" && npx jest --json --testPathPattern="src/.*\\.test\\.ts$" 2>&1 || echo "TESTS_FAILED"`;
    
    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: 60000, // 60 segundos de timeout
        maxBuffer: 10 * 1024 * 1024 // 10MB buffer
      });

      const output = stdout + stderr;
      
      // Tenta parsear o JSON do Jest
      // O Jest pode retornar JSON no meio da saída, então precisamos extrair o último JSON válido
      let jsonData = null;
      
      // Procura por objetos JSON válidos na saída
      // Tenta encontrar o JSON mais completo (geralmente o último)
      const jsonMatches = output.match(/\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/gs);
      
      if (jsonMatches && jsonMatches.length > 0) {
        // Tenta parsear cada match, começando pelo último (mais completo)
        for (let i = jsonMatches.length - 1; i >= 0; i--) {
          try {
            const parsed = JSON.parse(jsonMatches[i]);
            // Verifica se tem a estrutura esperada do Jest
            if (parsed && (parsed.numTotalTests !== undefined || parsed.testResults !== undefined)) {
              jsonData = parsed;
              break;
            }
          } catch (e) {
            // Continua tentando
          }
        }
      }
      
      // Fallback: tenta encontrar JSON a partir do primeiro {
      if (!jsonData) {
        const jsonStart = output.indexOf('{');
        if (jsonStart !== -1) {
          // Tenta encontrar o final do JSON (último })
          let braceCount = 0;
          let jsonEnd = jsonStart;
          for (let i = jsonStart; i < output.length; i++) {
            if (output[i] === '{') braceCount++;
            if (output[i] === '}') {
              braceCount--;
              if (braceCount === 0) {
                jsonEnd = i + 1;
                break;
              }
            }
          }
          
          if (jsonEnd > jsonStart) {
            try {
              const jsonString = output.substring(jsonStart, jsonEnd);
              const parsed = JSON.parse(jsonString);
              if (parsed && (parsed.numTotalTests !== undefined || parsed.testResults !== undefined)) {
                jsonData = parsed;
              }
            } catch (e) {
              // Se não conseguir parsear, continua com output texto
            }
          }
        }
      }

      // Se conseguiu parsear JSON, retorna formatado
      if (jsonData) {
        // Garante que os valores numéricos sejam números válidos (não undefined/null)
        const numTotalTests = typeof jsonData.numTotalTests === 'number' ? jsonData.numTotalTests : 0;
        const numPassedTests = typeof jsonData.numPassedTests === 'number' ? jsonData.numPassedTests : 0;
        const numFailedTests = typeof jsonData.numFailedTests === 'number' ? jsonData.numFailedTests : 0;
        const numPendingTests = typeof jsonData.numPendingTests === 'number' ? jsonData.numPendingTests : 0;
        const numTodoTests = typeof jsonData.numTodoTests === 'number' ? jsonData.numTodoTests : 0;
        
        return res.json({
          success: jsonData.success === true,
          summary: {
            numTotalTests,
            numPassedTests,
            numFailedTests,
            numPendingTests,
            numTodoTests,
            startTime: jsonData.startTime || 0,
            success: jsonData.success === true
          },
          tests: (jsonData.testResults || []).map((testFile: any) => ({
            file: path.basename(testFile.name || ''),
            status: testFile.status || 'unknown',
            message: testFile.message || '',
            assertionResults: (testFile.assertionResults || []).map((assertion: any) => ({
              title: assertion.title || '',
              status: assertion.status || 'unknown',
              duration: assertion.duration || 0
            }))
          })),
          output: output
        });
      }

      // Se não conseguiu parsear, retorna output texto
      return res.json({
        success: !output.includes('TESTS_FAILED') && output.includes('PASS'),
        summary: {
          success: !output.includes('TESTS_FAILED'),
          numTotalTests: 0,
          numPassedTests: 0,
          numFailedTests: 0,
          numPendingTests: 0
        },
        tests: [],
        output: output
      });

    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error.message || 'Erro ao executar testes',
        output: error.stdout || error.stderr || ''
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      error: error.message || 'Erro interno',
      output: ''
    });
  }
});

export { router as testRoutes };

