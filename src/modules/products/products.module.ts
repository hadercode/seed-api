import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductOrmEntity } from './infrastructure/persistence/typeorm/product.orm-entity';
import { ProductTypeOrmRepository } from './infrastructure/persistence/typeorm/product.typeorm-repository';
import { PRODUCT_REPOSITORY_TOKEN } from './domain/repositories/product.repository.contract';
import { GetProductsUseCase } from './application/get-products.use-case';
import { CreateProductUseCase } from './application/create-product.use-case';
import { ProductsController } from './presentation/controllers/products.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ProductOrmEntity])],
  controllers: [ProductsController],
  providers: [
    ProductTypeOrmRepository,
    {
      provide: PRODUCT_REPOSITORY_TOKEN,
      useExisting: ProductTypeOrmRepository,
    },
    {
      provide: GetProductsUseCase,
      useFactory: (repo: ProductTypeOrmRepository) =>
        new GetProductsUseCase(repo),
      inject: [PRODUCT_REPOSITORY_TOKEN],
    },
    {
      provide: CreateProductUseCase,
      useFactory: (repo: ProductTypeOrmRepository) =>
        new CreateProductUseCase(repo),
      inject: [PRODUCT_REPOSITORY_TOKEN],
    },
  ],
  exports: [GetProductsUseCase, CreateProductUseCase],
})
export class ProductsModule {}
