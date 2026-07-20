import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { ProductOrmEntity } from '../modules/products/infrastructure/persistence/typeorm/product.orm-entity';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('DatabaseSeeder');

  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  const productRepo = dataSource.getRepository(ProductOrmEntity);

  logger.log('Iniciando proceso de Seeding para Productos de Ejemplo...');

  const count = await productRepo.count();
  if (count === 0) {
    logger.log('Insertando productos de prueba...');
    const demoProducts = productRepo.create([
      {
        sku: 'DEMO-001',
        name: 'Laptop Pro 15',
        description: 'Computadora portátil de prueba',
        price: 1299.99,
        stock: 25,
        isActive: true,
      },
      {
        sku: 'DEMO-002',
        name: 'Monitor 4K 27',
        description: 'Monitor de ultra alta definición',
        price: 499.5,
        stock: 15,
        isActive: true,
      },
    ]);
    await productRepo.save(demoProducts);
    logger.log('Productos de prueba creados exitosamente.');
  } else {
    logger.log('Los productos de prueba ya existen.');
  }

  logger.log('Proceso de Seeding finalizado.');
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Error durante el seeding:', err);
  process.exit(1);
});
