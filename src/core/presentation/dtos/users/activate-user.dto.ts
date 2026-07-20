import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ActivateUserDto {
  @ApiProperty({ description: 'Token temporal de activación recibido' })
  @IsString()
  @IsNotEmpty({ message: 'El token de activación es requerido' })
  token: string;

  @ApiProperty({
    example: 'NewSecurePassword123!',
    description: 'Nueva contraseña elegida por el usuario',
  })
  @IsString()
  @IsNotEmpty({ message: 'La nueva contraseña es requerida' })
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  newPassword: string;
}
