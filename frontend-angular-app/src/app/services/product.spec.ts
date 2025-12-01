import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ProductService } from './product.service';
import { Product } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch products', () => {
    const mockProducts: Product[] = [
      { id: 1, name: 'Product 1', price: 100, description: 'Test product 1' },
      { id: 2, name: 'Product 2', price: 200, description: 'Test product 2' }
    ];

    service.getProducts().subscribe(products => {
      expect(products.length).toBe(2);
      expect(products).toEqual(mockProducts);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/products');
    expect(req.request.method).toBe('GET');
    req.flush(mockProducts);
  });

  it('should create a product', () => {
    const newProduct: Product = { name: 'New Product', price: 150 };
    const mockResponse: Product = { id: 3, ...newProduct };

    service.createProduct(newProduct).subscribe(product => {
      expect(product).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/products');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(newProduct);
    req.flush(mockResponse);
  });

  it('should get product by id', () => {
    const mockProduct: Product = { id: 1, name: 'Test Product', price: 100 };

    service.getProductById(1).subscribe(product => {
      expect(product).toEqual(mockProduct);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/products/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockProduct);
  });

  it('should update a product', () => {
    const updateData: Product = { name: 'Updated Product', price: 250 };
    const mockResponse: Product = { id: 1, ...updateData };

    service.updateProduct(1, updateData).subscribe(product => {
      expect(product).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('http://localhost:8000/api/products/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush(mockResponse);
  });

  it('should delete a product', () => {
    service.deleteProduct(1).subscribe(response => {
      expect(response).toBeDefined();
    });

    const req = httpMock.expectOne('http://localhost:8000/api/products/1');
    expect(req.request.method).toBe('DELETE');
    req.flush({});
  });
});
