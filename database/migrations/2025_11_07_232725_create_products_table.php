<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id(); // ID autoincremental
            $table->string('name', 200); // Nombre del producto
            $table->text('description')->nullable(); // Descripción opcional
            $table->decimal('price', 10, 2); // Precio con 2 decimales
            $table->integer('stock')->default(0); // Stock por defecto 0
            $table->string('image')->nullable(); // Imagen opcional
            $table->timestamps(); // created_at y updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
