import {
  IsArray,
  IsUUID,
  IsString,
  IsOptional,
  ArrayNotEmpty,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignRolePermissionsDto {
  @ApiProperty({ type: [String], description: 'Arreglo de UUIDs de roles' })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('4', { each: true })
  roleIds: string[];

  @ApiProperty({
    type: [String],
    required: false,
    description: 'Arreglo de códigos de permisos (ej. users.create)',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @ApiProperty({
    type: [String],
    required: false,
    description: 'Arreglo de módulos para asignar todos sus permisos',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modules?: string[];
}
