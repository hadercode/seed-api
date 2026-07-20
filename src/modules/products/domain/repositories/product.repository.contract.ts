import { Product } from '../entities/product.entity';

export const PRODUCT_REPOSITORY_TOKEN = 'IProductRepository';

export interface IProductRepository {
  findAll(): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  save(product: Product): Promise<void>;
}
