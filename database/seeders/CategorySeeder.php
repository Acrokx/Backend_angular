<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Electrónicos',
                'slug' => 'electronicos',
                'description' => 'Productos electrónicos y gadgets'
            ],
            [
                'name' => 'Ropa y Accesorios',
                'slug' => 'ropa-accesorios',
                'description' => 'Ropa, zapatos y accesorios de moda'
            ],
            [
                'name' => 'Hogar y Jardín',
                'slug' => 'hogar-jardin',
                'description' => 'Artículos para el hogar y jardín'
            ],
            [
                'name' => 'Deportes y Fitness',
                'slug' => 'deportes-fitness',
                'description' => 'Equipamiento deportivo y fitness'
            ],
            [
                'name' => 'Libros y Educación',
                'slug' => 'libros-educacion',
                'description' => 'Libros, cursos y material educativo'
            ]
        ];

        foreach ($categories as $category) {
            \App\Models\Category::create($category);
        }
    }
}
