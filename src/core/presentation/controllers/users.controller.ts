import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Public } from '../../infrastructure/auth/decorators/public.decorator';
import { RequirePermissions } from '../../infrastructure/auth/decorators/require-permissions.decorator';
import { CurrentUser } from '../../infrastructure/auth/decorators/current-user.decorator';

import { CreateUserUseCase } from '../../application/users/create-user.use-case';
import { ActivateUserUseCase } from '../../application/users/activate-user.use-case';
import { ResendActivationUseCase } from '../../application/users/resend-activation.use-case';
import { GetUsersUseCase } from '../../application/users/get-users.use-case';
import { GetUserByIdUseCase } from '../../application/users/get-user-by-id.use-case';
import { UpdateUserUseCase } from '../../application/users/update-user.use-case';
import { DeleteUserUseCase } from '../../application/users/delete-user.use-case';
import { OverrideUserPermissionsUseCase } from '../../application/users/override-user-permissions.use-case';

import { CreateUserDto } from '../dtos/users/create-user.dto';
import { UpdateUserDto } from '../dtos/users/update-user.dto';
import { ActivateUserDto } from '../dtos/users/activate-user.dto';
import { QueryUsersDto } from '../dtos/users/query-users.dto';
import { OverrideUserPermissionsDto } from '../dtos/users/override-user-permissions.dto';

@ApiTags('Usuarios')
@Controller('api/v1/users')
export class UsersController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly activateUserUseCase: ActivateUserUseCase,
    private readonly resendActivationUseCase: ResendActivationUseCase,
    private readonly getUsersUseCase: GetUsersUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly overrideUserPermissionsUseCase: OverrideUserPermissionsUseCase,
  ) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('users.create')
  @ApiOperation({
    summary: 'Crear un nuevo usuario con enlace/token de activación de 48 hrs',
  })
  @ApiResponse({
    status: 201,
    description: 'Usuario creado exitosamente con token de activación',
  })
  async createUser(
    @Body() dto: CreateUserDto,
    @CurrentUser('id') currentUserId: string,
  ) {
    const result = await this.createUserUseCase.execute({
      ...dto,
      createdById: currentUserId,
    });

    return {
      id: result.user.id,
      email: result.user.email,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      isActive: result.user.isActive,
      roles: result.user.roles,
      createdAt: result.user.createdAt,
      activationToken: result.rawActivationToken,
      activationExpiresAt: result.expiresAt,
    };
  }

  @Public()
  @Post('activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Activar cuenta de usuario y establecer contraseña',
  })
  @ApiResponse({ status: 200, description: 'Cuenta activada exitosamente' })
  async activateAccount(@Body() dto: ActivateUserDto) {
    return this.activateUserUseCase.execute(dto);
  }

  @Post(':id/resend-activation')
  @ApiBearerAuth()
  @RequirePermissions('users.update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reenviar / regenerar enlace de activación (expiración 48 hrs)',
  })
  @ApiResponse({
    status: 200,
    description: 'Nuevo token de activación generado exitosamente',
  })
  async resendActivation(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.resendActivationUseCase.execute(id);
    return {
      userId: result.user.id,
      email: result.user.email,
      activationToken: result.rawActivationToken,
      activationExpiresAt: result.expiresAt,
    };
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('users.read')
  @ApiOperation({
    summary: 'Listar usuarios paginados con opciones de búsqueda y filtros',
  })
  @ApiResponse({ status: 200, description: 'Lista paginada de usuarios' })
  async getUsers(@Query() query: QueryUsersDto) {
    return this.getUsersUseCase.execute(query);
  }

  @Get(':id')
  @ApiBearerAuth()
  @RequirePermissions('users.read')
  @ApiOperation({ summary: 'Obtener detalle de un usuario por su ID' })
  @ApiResponse({ status: 200, description: 'Detalle del usuario' })
  async getUserById(@Param('id', ParseUUIDPipe) id: string) {
    return this.getUserByIdUseCase.execute(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @RequirePermissions('users.update')
  @ApiOperation({ summary: 'Actualizar perfil y roles de un usuario' })
  @ApiResponse({ status: 200, description: 'Usuario actualizado exitosamente' })
  async updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
  ) {
    return this.updateUserUseCase.execute({
      id,
      ...dto,
    });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @RequirePermissions('users.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Eliminar un usuario' })
  @ApiResponse({ status: 200, description: 'Usuario eliminado exitosamente' })
  async deleteUser(@Param('id', ParseUUIDPipe) id: string) {
    await this.deleteUserUseCase.execute(id);
    return {
      message: 'Usuario eliminado exitosamente.',
    };
  }

  @Put('permissions')
  @ApiBearerAuth()
  @RequirePermissions('users.update')
  @ApiOperation({
    summary: 'Sobrescribir permisos de usuarios (Modelo B: Grant/Deny)',
  })
  @ApiResponse({
    status: 200,
    description: 'Sobrescrituras aplicadas exitosamente',
  })
  async overridePermissions(@Body() dto: OverrideUserPermissionsDto) {
    await this.overrideUserPermissionsUseCase.execute(dto);
    return {
      message: `Sobrescrituras de permisos aplicadas exitosamente a ${dto.userIds.length} usuario(s).`,
    };
  }
}
