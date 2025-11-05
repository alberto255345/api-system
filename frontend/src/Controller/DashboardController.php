<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class DashboardController extends AbstractController
{
    #[Route('/', name: 'dashboard_index')]
    public function index(): Response
    {
        $apiBaseUrl = getenv('API_BASE_URL') ?: 'http://localhost:3000/api';
        return $this->render('dashboard/index.html.twig', [
            'api_base_url' => $apiBaseUrl,
        ]);
    }
}
