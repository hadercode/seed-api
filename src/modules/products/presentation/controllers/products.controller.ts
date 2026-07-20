import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../core/infrastructure/auth/guards/jwt-auth.guard';
import { RbacGuard } from '../../../../core/infrastructure/auth/guards/rbac.guard';
import { RequirePermissions } from '../../../../core/infrastructure/auth/decorators/require-permissions.decorator';
import { GetProductsUseCase } from '../../application/get-products.use-case';
import { CreateProductUseCase } from '../../application/create-product.use-case';
import { CreateProductDto } from '../dtos/create-product.dto';
import { Responses } from '../../../../core/infrastructure/http/helpers/responses.helper';

@ApiTags('Products (Ejemplo de Negocio)')
@ApiBearerAuth('bearer-jwt')
@UseGuards(JwtAuthGuard, RbacGuard)
@Controller('api/v1/products')
export class ProductsController {
  constructor(
    private readonly getProductsUseCase: GetProductsUseCase,
    private readonly createProductUseCase: CreateProductUseCase,
  ) {}

  @Get()
  @RequirePermissions('products:read')
  @ApiOperation({ summary: 'Obtener lista de productos activos (Requiere permiso products:read)' })
  @ApiResponse({ status: 200, description: 'Lista de productos obtenida exitosamente.' })
  @ApiResponse({ status: 401, description: 'No autenticado o token RS256 inválido.' })
  @ApiResponse({ status: 403, description: 'No autorizado. Permiso products:read faltante.' })
  async getProducts() {
    const products = await this.getProductsUseCase.execute();
    return Responses.ok(
      products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        isActive: p.isActive,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      })),
      'Products list retrieved successfully',
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @RequirePermissions('products:create')
  @ApiOperation({ summary: 'Crear un nuevo producto de negocio (Requiere permiso products:create)' })
  @ApiResponse({ status: 201, description: 'Producto creado exitosamente.' })
  @ApiResponse({ status: 401, description: 'No autenticado o token RS256 inválido.' })
  @ApiResponse({ status: 403, description: 'No autorizado. Permiso products:create faltante.' })
  async createProduct(@Body() dto: CreateProductDto) {
    const product = await this.createProductUseCase.execute(dto);
    return Responses.created(
      {
        id: product.id,
        sku: product.sku,
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        isActive: product.isActive,
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      },
      'Product created successfully',
    );
  }
}
