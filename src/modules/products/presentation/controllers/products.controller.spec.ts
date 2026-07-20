import { ProductsController } from './products.controller';
import { GetProductsUseCase } from '../../application/get-products.use-case';
import { CreateProductUseCase } from '../../application/create-product.use-case';
import { Product } from '../../domain/entities/product.entity';

describe('ProductsController', () => {
  let controller: ProductsController;
  let getProductsUseCase: jest.Mocked<GetProductsUseCase>;
  let createProductUseCase: jest.Mocked<CreateProductUseCase>;

  beforeEach(() => {
    getProductsUseCase = {
      execute: jest.fn(),
    } as any;

    createProductUseCase = {
      execute: jest.fn(),
    } as any;

    controller = new ProductsController(
      getProductsUseCase,
      createProductUseCase,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return a list of products', async () => {
    const mockProduct = new Product({
      id: 'prod-1',
      sku: 'SKU-001',
      name: 'Test Product',
      description: 'Test Description',
      price: 99.99,
      stock: 10,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    getProductsUseCase.execute.mockResolvedValue([mockProduct]);

    const result = await controller.getProducts();
    expect(result.status).toBe('success');
    expect(result.data).toHaveLength(1);
    expect(result.data[0].sku).toBe('SKU-001');
  });
});
