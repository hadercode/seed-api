import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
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
import { RequirePermissions } from '../../infrastructure/auth/decorators/require-permissions.decorator';
import { CurrentUser } from '../../infrastructure/auth/decorators/current-user.decorator';

import { CreateRoleUseCase } from '../../application/roles/create-role.use-case';
import { GetRolesUseCase } from '../../application/roles/get-roles.use-case';
import { GetRoleByIdUseCase } from '../../application/roles/get-role-by-id.use-case';
import { UpdateRoleUseCase } from '../../application/roles/update-role.use-case';
import { ToggleRoleStatusUseCase } from '../../application/roles/toggle-role-status.use-case';
import { DeleteRoleUseCase } from '../../application/roles/delete-role.use-case';
import { AssignRolePermissionsUseCase } from '../../application/roles/assign-role-permissions.use-case';

import { CreateRoleDto } from '../dtos/roles/create-role.dto';
import { UpdateRoleDto } from '../dtos/roles/update-role.dto';
import { ToggleRoleStatusDto } from '../dtos/roles/toggle-role-status.dto';
import { QueryRolesDto } from '../dtos/roles/query-roles.dto';
import { AssignRolePermissionsDto } from '../dtos/roles/assign-role-permissions.dto';

@ApiTags('Roles')
@Controller('api/v1/roles')
export class RolesController {
  constructor(
    private readonly createRoleUseCase: CreateRoleUseCase,
    private readonly getRolesUseCase: GetRolesUseCase,
    private readonly getRoleByIdUseCase: GetRoleByIdUseCase,
    private readonly updateRoleUseCase: UpdateRoleUseCase,
    private readonly toggleRoleStatusUseCase: ToggleRoleStatusUseCase,
    private readonly deleteRoleUseCase: DeleteRoleUseCase,
    private readonly assignRolePermissionsUseCase: AssignRolePermissionsUseCase,
  ) {}

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('roles.read')
  @ApiOperation({
    summary: 'Listar roles paginados con conteo de usuarios asignados',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de roles obtenida exitosamente',
  })
  async getRoles(@Query() query: QueryRolesDto) {
    const result = await this.getRolesUseCase.execute(query);
    return {
      items: result.items.map((item) => ({
        id: item.role.id,
        code: item.role.code,
        name: item.role.name,
        description: item.role.description,
        isActive: item.role.isActive,
        usersCount: item.usersCount,
        createdAt: item.role.createdAt,
        updatedAt: item.role.updatedAt,
      })),
      meta: result.meta,
    };
  }

  @Get(':id')
  @ApiBearerAuth()
  @RequirePermissions('roles.read')
  @ApiOperation({ summary: 'Obtener detalle de un rol por su ID' })
  @ApiResponse({ status: 200, description: 'Detalle del rol' })
  async getRoleById(@Param('id', ParseUUIDPipe) id: string) {
    const result = await this.getRoleByIdUseCase.execute(id);
    return {
      id: result.role.id,
      code: result.role.code,
      name: result.role.name,
      description: result.role.description,
      isActive: result.role.isActive,
      usersCount: result.usersCount,
      createdAt: result.role.createdAt,
      updatedAt: result.role.updatedAt,
    };
  }

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('roles.create')
  @ApiOperation({ summary: 'Crear un nuevo rol' })
  @ApiResponse({ status: 201, description: 'Rol creado exitosamente' })
  async createRole(
    @Body() dto: CreateRoleDto,
    @CurrentUser('id') currentUserId?: string,
  ) {
    const role = await this.createRoleUseCase.execute({
      ...dto,
      createdById: currentUserId,
    });

    return {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      isActive: role.isActive,
      usersCount: 0,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }

  @Put(':id')
  @ApiBearerAuth()
  @RequirePermissions('roles.update')
  @ApiOperation({
    summary: 'Editar información de un rol (nombre y descripción)',
  })
  @ApiResponse({ status: 200, description: 'Rol actualizado exitosamente' })
  async updateRole(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRoleDto,
  ) {
    const result = await this.updateRoleUseCase.execute({
      id,
      ...dto,
    });

    return {
      id: result.role.id,
      code: result.role.code,
      name: result.role.name,
      description: result.role.description,
      isActive: result.role.isActive,
      usersCount: result.usersCount,
      createdAt: result.role.createdAt,
      updatedAt: result.role.updatedAt,
    };
  }

  @Patch(':id/status')
  @ApiBearerAuth()
  @RequirePermissions('roles.update')
  @ApiOperation({ summary: 'Activar o desactivar un rol' })
  @ApiResponse({
    status: 200,
    description: 'Estado del rol actualizado exitosamente',
  })
  async toggleRoleStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ToggleRoleStatusDto,
  ) {
    const role = await this.toggleRoleStatusUseCase.execute({
      id,
      isActive: dto.isActive,
    });

    return {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      isActive: role.isActive,
      message: `El estado del rol ha sido actualizado a ${role.isActive ? 'activo' : 'inactivo'}.`,
    };
  }

  @Delete(':id')
  @ApiBearerAuth()
  @RequirePermissions('roles.delete')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Eliminar un rol (solo si no tiene usuarios asignados)',
  })
  @ApiResponse({ status: 200, description: 'Rol eliminado exitosamente' })
  async deleteRole(@Param('id', ParseUUIDPipe) id: string) {
    await this.deleteRoleUseCase.execute(id);
    return {
      message: 'Rol eliminado exitosamente.',
    };
  }

  @Put('permissions')
  @ApiBearerAuth()
  @RequirePermissions('roles.update')
  @ApiOperation({ summary: 'Asignar permisos a roles (reemplazo completo)' })
  @ApiResponse({ status: 200, description: 'Permisos asignados exitosamente' })
  async assignPermissions(@Body() dto: AssignRolePermissionsDto) {
    await this.assignRolePermissionsUseCase.execute(dto);
    return {
      message: `Permisos asignados exitosamente a ${dto.roleIds.length} rol(es).`,
    };
  }
}
