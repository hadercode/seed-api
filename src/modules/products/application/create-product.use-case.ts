import { Product } from '../domain/entities/product.entity';
import { IProductRepository } from '../domain/repositories/product.repository.contract';
import { ConflictDomainException } from '../../../core/domain/exceptions/domain.exception';
import { randomUUID } from 'crypto';

export interface CreateProductCommand {
  sku: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
}

export class CreateProductUseCase {
  constructor(private readonly productRepository: IProductRepository) {}

  async execute(command: CreateProductCommand): Promise<Product> {
    const existing = await this.productRepository.findBySku(command.sku);
    if (existing) {
      throw new ConflictDomainException(
        `Product with SKU "${command.sku}" already exists.`,
      );
    }

    const now = new Date();
    const product = new Product({
      id: randomUUID(),
      sku: command.sku,
      name: command.name,
      description: command.description,
      price: command.price,
      stock: command.stock,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    await this.productRepository.save(product);
    return product;
  }
}
