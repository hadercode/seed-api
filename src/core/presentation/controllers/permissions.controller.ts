import { Controller, Get } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RequirePermissions } from '../../infrastructure/auth/decorators/require-permissions.decorator';
import { GetGroupedPermissionsUseCase } from '../../application/permissions/get-grouped-permissions.use-case';

@ApiTags('Permissions')
@Controller('api/v1/permissions')
export class PermissionsController {
  constructor(
    private readonly getGroupedPermissionsUseCase: GetGroupedPermissionsUseCase,
  ) {}

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('roles.read')
  @ApiOperation({
    summary: 'Obtener catálogo de permisos agrupados por módulo',
  })
  @ApiResponse({ status: 200, description: 'Catálogo obtenido exitosamente' })
  async getPermissions() {
    const data = await this.getGroupedPermissionsUseCase.execute();
    return data;
  }
}
