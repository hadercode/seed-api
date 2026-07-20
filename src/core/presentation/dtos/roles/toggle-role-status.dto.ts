import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty } from 'class-validator';

export class ToggleRoleStatusDto {
  @ApiProperty({
    example: false,
    description: 'Estado del rol (true = activo, false = inactivo)',
  })
  @IsBoolean({ message: 'El campo isActive debe ser un valor booleano' })
  @IsNotEmpty({ message: 'El campo isActive es requerido' })
  isActive: boolean;
}
