<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\HttpClient\HttpClient;

class TestController extends AbstractController
{
    #[Route('/tests', name: 'tests')]
    public function index(): Response
    {
        // Não executa testes automaticamente - apenas mostra a página
        return $this->render('tests/index.html.twig', [
            'testResults' => null,
            'apiBaseUrl' => getenv('API_BASE_URL') ?: 'http://api:3000/api'
        ]);
    }

    #[Route('/tests/run', name: 'tests_run', methods: ['POST'])]
    public function run(): Response
    {
        $apiBaseUrl = getenv('API_BASE_URL') ?: 'http://api:3000/api';
        $testResults = $this->runTests($apiBaseUrl);
        
        return $this->json($testResults);
    }

    private function runTests(string $apiBaseUrl): array
    {
        $results = [
            'success' => false,
            'output' => '',
            'summary' => null,
            'tests' => [],
            'error' => null
        ];

        try {
            $client = HttpClient::create([
                'timeout' => 120, // 2 minutos para executar testes
            ]);

            // Remove /api do final se existir e adiciona /tests
            $apiUrl = rtrim($apiBaseUrl, '/api') . '/api/tests';
            
            $response = $client->request('GET', $apiUrl);
            
            if ($response->getStatusCode() === 200) {
                $data = $response->toArray();
                
                $results['success'] = $data['success'] ?? false;
                $results['output'] = $data['output'] ?? '';
                $results['summary'] = $data['summary'] ?? null;
                $results['tests'] = $data['tests'] ?? [];
                $results['error'] = $data['error'] ?? null;
            } else {
                $results['error'] = 'Erro ao executar testes: HTTP ' . $response->getStatusCode();
            }
        } catch (\Exception $e) {
            $results['error'] = 'Erro ao conectar com a API: ' . $e->getMessage();
        }
        
        return $results;
    }
}

