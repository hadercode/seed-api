import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'PROD-001', description: 'Código único SKU del producto' })
  @IsString()
  @IsNotEmpty()
  sku: string;

  @ApiProperty({ example: 'Laptop Pro 15', description: 'Nombre comercial del producto' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Laptop de alto rendimiento para desarrolladores', description: 'Descripción opcional' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 1299.99, description: 'Precio unitario en USD' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 50, description: 'Cantidad inicial en inventario' })
  @IsNumber()
  @Min(0)
  stock: number;
}
