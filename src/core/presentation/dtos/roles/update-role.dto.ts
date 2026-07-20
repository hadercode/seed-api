import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, MaxLength } from 'class-validator';

export class UpdateRoleDto {
  @ApiProperty({
    example: 'Gerente de Tienda Senior',
    description: 'Nombre descriptivo del rol',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del rol es requerido' })
  @MaxLength(100, {
    message: 'El nombre del rol no debe exceder los 100 caracteres',
  })
  name: string;

  @ApiPropertyOptional({
    example: 'Encargado principal del control de inventario y caja de sucursal',
    description: 'Descripción detallada de la función del rol',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
