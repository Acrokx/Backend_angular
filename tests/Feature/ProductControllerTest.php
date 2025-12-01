<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

class ProductControllerTest extends TestCase
{
    use RefreshDatabase;

    private $user;
    private $token;

    protected function setUp(): void
    {
        parent::setUp();

        // Crear usuario de prueba
        $this->user = User::factory()->create([
            'email' => 'test@example.com',
            'password' => bcrypt('password')
        ]);

        // Generar token JWT
        $this->token = auth()->login($this->user);
    }

    public function test_can_create_product()
    {
        $productData = [
            'name' => 'Test Product',
            'description' => 'Test Description',
            'price' => 99.99,
            'stock' => 10
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token
        ])->postJson('/api/products', $productData);

        $response->assertStatus(201)
                ->assertJson([
                    'name' => 'Test Product',
                    'price' => 99.99
                ]);

        $this->assertDatabaseHas('products', $productData);
    }

    public function test_can_list_products()
    {
        Product::factory(3)->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token
        ])->getJson('/api/products');

        $response->assertStatus(200)
                ->assertJsonCount(3);
    }

    public function test_can_get_single_product()
    {
        $product = Product::factory()->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token
        ])->getJson("/api/products/{$product->id}");

        $response->assertStatus(200)
                ->assertJson([
                    'id' => $product->id,
                    'name' => $product->name
                ]);
    }

    public function test_can_update_product()
    {
        $product = Product::factory()->create();

        $updateData = [
            'name' => 'Updated Product',
            'price' => 149.99
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token
        ])->putJson("/api/products/{$product->id}", $updateData);

        $response->assertStatus(200)
                ->assertJson([
                    'name' => 'Updated Product',
                    'price' => 149.99
                ]);

        $this->assertDatabaseHas('products', $updateData);
    }

    public function test_can_delete_product()
    {
        $product = Product::factory()->create();

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token
        ])->deleteJson("/api/products/{$product->id}");

        $response->assertStatus(200);

        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }

    public function test_validates_required_fields()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token
        ])->postJson('/api/products', []);

        $response->assertStatus(422)
                ->assertJsonValidationErrors(['name', 'price']);
    }

    public function test_requires_authentication()
    {
        $productData = [
            'name' => 'Test Product',
            'price' => 99.99
        ];

        $response = $this->postJson('/api/products', $productData);

        $response->assertStatus(401);
    }

    public function test_returns_404_for_nonexistent_product()
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token
        ])->getJson('/api/products/999');

        $response->assertStatus(404)
                ->assertJson(['message' => 'Producto no encontrado']);
    }
}
