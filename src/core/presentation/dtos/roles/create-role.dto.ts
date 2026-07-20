import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsOptional,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({
    example: 'STORE_MANAGER',
    description:
      'Código único identificador del rol en mayúsculas sin espacios',
  })
  @IsString()
  @IsNotEmpty({ message: 'El código del rol es requerido' })
  @MaxLength(50, {
    message: 'El código del rol no debe exceder los 50 caracteres',
  })
  @Matches(/^[A-Z0-9_]+$/, {
    message:
      'El código debe contener únicamente letras mayúsculas, números y guiones bajos',
  })
  code: string;

  @ApiProperty({
    example: 'Gerente de Tienda',
    description: 'Nombre descriptivo del rol',
  })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del rol es requerido' })
  @MaxLength(100, {
    message: 'El nombre del rol no debe exceder los 100 caracteres',
  })
  name: string;

  @ApiPropertyOptional({
    example: 'Encargado del control de inventario y caja de sucursal',
    description: 'Descripción detallada de la función del rol',
  })
  @IsOptional()
  @IsString()
  description?: string;
}
