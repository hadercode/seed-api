import { Product } from '../domain/entities/product.entity';
import { IProductRepository } from '../domain/repositories/product.repository.contract';

export class GetProductsUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(): Promise<Product[]> {
    return this.productRepository.findAll();
  }
}
