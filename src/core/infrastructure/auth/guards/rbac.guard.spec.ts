import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RbacGuard } from './rbac.guard';

describe('RbacGuard', () => {
  let guard: RbacGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RbacGuard(reflector);
  });

  const createMockContext = (
    userPayload: any,
    isPublic = false,
  ): ExecutionContext => {
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => ({
          user: userPayload,
          headers: {},
        }),
      }),
    } as ExecutionContext;
  };

  it('should allow access if route is public', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return true;
      return null;
    });

    const context = createMockContext(null, true);
    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('should allow access if superAdmin', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'requirePermissions') return ['products:read'];
      return null;
    });

    const context = createMockContext({ sub: 'user-1', isSuperAdmin: true });
    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('should allow access statelessly via JWT permissions array', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'requirePermissions') return ['products:read'];
      return null;
    });

    const context = createMockContext({
      sub: 'user-1',
      isSuperAdmin: false,
      permissions: ['products:read', 'products:create'],
    });

    const result = await guard.canActivate(context);
    expect(result).toBe(true);
  });

  it('should deny access statelessly if JWT permissions array lacks required permission', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'requirePermissions') return ['products:delete'];
      return null;
    });

    const context = createMockContext({
      sub: 'user-1',
      isSuperAdmin: false,
      permissions: ['products:read'],
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should deny access if JWT permissions is missing or empty for non-superAdmin', async () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key) => {
      if (key === 'isPublic') return false;
      if (key === 'requirePermissions') return ['products:read'];
      return null;
    });

    const context = createMockContext({
      sub: 'user-1',
      isSuperAdmin: false,
    });

    await expect(guard.canActivate(context)).rejects.toThrow(
      ForbiddenException,
    );
  });
});
