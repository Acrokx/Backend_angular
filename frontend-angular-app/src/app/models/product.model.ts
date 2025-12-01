export interface Product {
  id?: number; // Opcional al crear, el backend lo genera
  name: string;
  description?: string;
  price: number;
  stock?: number;
  image?: string;
  createdAt?: Date;
  updatedAt?: Date;
}