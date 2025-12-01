const request = require('supertest');
const app = require('../src/index');

describe('Product API', () => {
  test('POST /api/products should create a product', async () => {
    const productData = {
      name: 'Test Product',
      description: 'Test Description',
      price: 99.99,
      stock: 10
    };

    const response = await request(app)
      .post('/api/products')
      .send(productData)
      .expect(201);

    expect(response.body.name).toBe('Test Product');
    expect(response.body.price).toBe(99.99);
    expect(response.body).toHaveProperty('id');
  });

  test('GET /api/products should return products list', async () => {
    const response = await request(app)
      .get('/api/products')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });

  test('GET /api/products/:id should return single product', async () => {
    // First create a product
    const productData = {
      name: 'Product for Get Test',
      price: 49.99
    };

    const createResponse = await request(app)
      .post('/api/products')
      .send(productData);

    const productId = createResponse.body.id;

    // Then get it
    const response = await request(app)
      .get(`/api/products/${productId}`)
      .expect(200);

    expect(response.body.name).toBe('Product for Get Test');
    expect(response.body.id).toBe(productId);
  });

  test('PUT /api/products/:id should update product', async () => {
    // Create product first
    const productData = {
      name: 'Original Product',
      price: 29.99
    };

    const createResponse = await request(app)
      .post('/api/products')
      .send(productData);

    const productId = createResponse.body.id;

    // Update it
    const updateData = {
      name: 'Updated Product',
      price: 39.99
    };

    const response = await request(app)
      .put(`/api/products/${productId}`)
      .send(updateData)
      .expect(200);

    expect(response.body.name).toBe('Updated Product');
    expect(response.body.price).toBe(39.99);
  });

  test('DELETE /api/products/:id should delete product', async () => {
    // Create product first
    const productData = {
      name: 'Product to Delete',
      price: 19.99
    };

    const createResponse = await request(app)
      .post('/api/products')
      .send(productData);

    const productId = createResponse.body.id;

    // Delete it
    await request(app)
      .delete(`/api/products/${productId}`)
      .expect(200);

    // Verify it's gone
    await request(app)
      .get(`/api/products/${productId}`)
      .expect(404);
  });

  test('GET /api/products/:id should return 404 for non-existent product', async () => {
    const response = await request(app)
      .get('/api/products/99999')
      .expect(404);

    expect(response.body.message).toBe('Producto no encontrado');
  });

  test('POST /api/products should validate required fields', async () => {
    const invalidData = {
      description: 'Missing name and price'
    };

    const response = await request(app)
      .post('/api/products')
      .send(invalidData)
      .expect(500); // Sequelize validation error

    expect(response.body).toHaveProperty('message');
  });
});