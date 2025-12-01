import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { NotificationService } from '../../services/notification.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-form',
  standalone: true,
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
  imports: [ReactiveFormsModule, CommonModule]
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  isEditMode = false;
  productId: number | null = null;
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private notificationService: NotificationService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]]
    });
  }

  get nameControl() {
    return this.productForm.get('name')!;
  }

  get priceControl() {
    return this.productForm.get('price')!;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.productId = +id; // Convertir a número
        this.productService.getProductById(this.productId).subscribe({
          next: (data) => {
            this.productForm.patchValue(data);
          },
          error: (err) => {
            this.notificationService.addError('Error al cargar producto');
          }
        });
      }
    });
  }

  saveProduct(): void {
    if (this.productForm.invalid) {
      return;
    }
    this.isLoading = true;
    const product: Product = this.productForm.value;
    if (this.isEditMode && this.productId) {
      this.updateProduct(product);
    } else {
      this.createProduct(product);
    }
  }

  private createProduct(product: Product): void {
    this.productService.createProduct(product).subscribe({
      next: () => {
        this.isLoading = false;
        this.notificationService.addSuccess('Producto creado exitosamente');
        this.router.navigate(['/products']);
      },
      error: (err) => {
        this.isLoading = false;
        this.notificationService.addError('Error al crear producto');
      }
    });
  }

  private updateProduct(product: Product): void {
    this.productService.updateProduct(this.productId!, product).subscribe({
      next: () => {
        this.isLoading = false;
        this.notificationService.addSuccess('Producto actualizado exitosamente');
        this.router.navigate(['/products']);
      },
      error: (err) => {
        this.isLoading = false;
        this.notificationService.addError('Error al actualizar producto');
      }
    });
  }
}
