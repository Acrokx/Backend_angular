<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Product;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Crear productos manualmente
        Product::create([
            'name' => 'Laptop Gaming',
            'description' => 'Laptop de alto rendimiento para gaming',
            'price' => 1299.99,
            'stock' => 15
        ]);

        Product::create([
            'name' => 'Monitor 4K',
            'description' => 'Monitor Ultra HD de 27 pulgadas',
            'price' => 399.99,
            'stock' => 8
        ]);

        Product::create([
            'name' => 'Teclado Mecánico',
            'description' => 'Teclado gaming con switches rojos',
            'price' => 89.99,
            'stock' => 25
        ]);

        // Usar factory para crear 20 productos aleatorios adicionales
        Product::factory(20)->create();
    }
}
