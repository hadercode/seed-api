import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { UserOrmEntity } from '../core/infrastructure/persistence/entities/user.orm-entity';
import { RoleOrmEntity } from '../core/infrastructure/persistence/entities/role.orm-entity';
import * as bcrypt from 'bcrypt';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('DatabaseSeeder');

  // 1. Iniciar el ApplicationContext (solo Inyección de dependencias, no abre puertos HTTP)
  const app = await NestFactory.createApplicationContext(AppModule);

  // 2. Obtener el DataSource de TypeORM
  const dataSource = app.get(DataSource);
  const roleRepo = dataSource.getRepository(RoleOrmEntity);
  const userRepo = dataSource.getRepository(UserOrmEntity);

  logger.log('Iniciando proceso de Seeding...');

  // 3. Crear el rol SUPER_ADMIN si no existe
  let superAdminRole = await roleRepo.findOne({
    where: { code: 'SUPER_ADMIN' },
  });

  if (!superAdminRole) {
    logger.log('Creando rol SUPER_ADMIN...');
    superAdminRole = roleRepo.create({
      code: 'SUPER_ADMIN',
      name: 'Super Administrador',
      description: 'Rol con acceso total al sistema',
      isActive: true,
    });
    await roleRepo.save(superAdminRole);
  } else {
    logger.log('Rol SUPER_ADMIN ya existe.');
  }

  // 4. Crear el usuario administrador
  const adminEmail = 'admin@admin.com';
  const adminPasswordRaw = process.env.ADMIN_PASSWORD || 'admin';

  let adminUser = await userRepo.findOne({ where: { email: adminEmail } });

  if (!adminUser) {
    logger.log(`Creando usuario admin (${adminEmail})...`);

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(adminPasswordRaw, saltRounds);

    adminUser = userRepo.create({
      email: adminEmail,
      firstName: 'System',
      lastName: 'Administrator',
      passwordHash: passwordHash,
      isActive: true,
      isSuperAdmin: true, // Esto activa el bypass global de permisos
      roles: [superAdminRole],
    });

    await userRepo.save(adminUser);
    logger.log('Usuario admin creado exitosamente.');
  } else {
    logger.log(`Usuario ${adminEmail} ya existe.`);
  }

  logger.log('Proceso de Seeding finalizado.');

  // 5. Cerrar la aplicación
  await app.close();
}

bootstrap().catch((err) => {
  console.error('Error durante el seeding:', err);
  process.exit(1);
});
