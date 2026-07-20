import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { CreateUserUseCase } from '../../application/users/create-user.use-case';
import { ActivateUserUseCase } from '../../application/users/activate-user.use-case';
import { ResendActivationUseCase } from '../../application/users/resend-activation.use-case';
import { GetUsersUseCase } from '../../application/users/get-users.use-case';
import { GetUserByIdUseCase } from '../../application/users/get-user-by-id.use-case';
import { UpdateUserUseCase } from '../../application/users/update-user.use-case';
import { DeleteUserUseCase } from '../../application/users/delete-user.use-case';
import { OverrideUserPermissionsUseCase } from '../../application/users/override-user-permissions.use-case';
import { User } from '../../domain/entities/user.entity';

describe('UsersController', () => {
  let controller: UsersController;

  const mockUser = new User({
    id: 'usr-1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    passwordHash: 'hash',
    isActive: false,
    createdAt: new Date(),
  });

  const mockCreateUserUseCase = {
    execute: jest.fn().mockResolvedValue({
      user: mockUser,
      rawActivationToken: 'raw-token-123',
      expiresAt: new Date(),
    }),
  };

  const mockActivateUserUseCase = {
    execute: jest.fn().mockResolvedValue({
      message: 'Cuenta activada exitosamente.',
    }),
  };

  const mockResendActivationUseCase = {
    execute: jest.fn().mockResolvedValue({
      user: mockUser,
      rawActivationToken: 'new-token-456',
      expiresAt: new Date(),
    }),
  };

  const mockGetUsersUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: [mockUser],
      total: 1,
      page: 1,
      limit: 10,
    }),
  };

  const mockGetUserByIdUseCase = {
    execute: jest.fn().mockResolvedValue(mockUser),
  };

  const mockUpdateUserUseCase = {
    execute: jest.fn().mockResolvedValue(mockUser),
  };

  const mockDeleteUserUseCase = {
    execute: jest.fn().mockResolvedValue({
      message: 'Usuario eliminado exitosamente.',
    }),
  };

  const mockOverrideUserPermissionsUseCase = {
    execute: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: CreateUserUseCase, useValue: mockCreateUserUseCase },
        { provide: ActivateUserUseCase, useValue: mockActivateUserUseCase },
        {
          provide: ResendActivationUseCase,
          useValue: mockResendActivationUseCase,
        },
        { provide: GetUsersUseCase, useValue: mockGetUsersUseCase },
        { provide: GetUserByIdUseCase, useValue: mockGetUserByIdUseCase },
        { provide: UpdateUserUseCase, useValue: mockUpdateUserUseCase },
        { provide: DeleteUserUseCase, useValue: mockDeleteUserUseCase },
        {
          provide: OverrideUserPermissionsUseCase,
          useValue: mockOverrideUserPermissionsUseCase,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('debe estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('createUser debe retornar los datos del usuario con token de activación', async () => {
    const result = await controller.createUser(
      {
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
      },
      'admin-id',
    );

    expect(result.id).toBe(mockUser.id);
    expect(result.activationToken).toBe('raw-token-123');
    expect(mockCreateUserUseCase.execute).toHaveBeenCalledWith({
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      createdById: 'admin-id',
    });
  });

  it('activateAccount debe invocar activateUserUseCase.execute', async () => {
    const dto = { token: 'raw-token-123', newPassword: 'NewPassword123!' };
    const result = await controller.activateAccount(dto);

    expect(result.message).toBe('Cuenta activada exitosamente.');
    expect(mockActivateUserUseCase.execute).toHaveBeenCalledWith(dto);
  });

  it('resendActivation debe invocar resendActivationUseCase.execute', async () => {
    const result = await controller.resendActivation('usr-1');

    expect(result.userId).toBe('usr-1');
    expect(result.activationToken).toBe('new-token-456');
    expect(mockResendActivationUseCase.execute).toHaveBeenCalledWith('usr-1');
  });

  it('getUsers debe retornar la lista de usuarios paginada', async () => {
    const query = { page: 1, limit: 10 };
    const result = await controller.getUsers(query);

    expect(result.data).toHaveLength(1);
    expect(mockGetUsersUseCase.execute).toHaveBeenCalledWith(query);
  });

  it('getUserById debe retornar el usuario por id', async () => {
    const result = await controller.getUserById('usr-1');

    expect(result.id).toBe('usr-1');
    expect(mockGetUserByIdUseCase.execute).toHaveBeenCalledWith('usr-1');
  });

  it('updateUser debe invocar updateUserUseCase.execute con los datos actualizados', async () => {
    const dto = { firstName: 'Updated' };
    const result = await controller.updateUser('usr-1', dto);

    expect(result.id).toBe('usr-1');
    expect(mockUpdateUserUseCase.execute).toHaveBeenCalledWith({
      id: 'usr-1',
      firstName: 'Updated',
    });
  });

  it('deleteUser debe invocar deleteUserUseCase.execute y retornar mensaje de confirmación', async () => {
    const result = await controller.deleteUser('usr-1');

    expect(result.message).toBe('Usuario eliminado exitosamente.');
    expect(mockDeleteUserUseCase.execute).toHaveBeenCalledWith('usr-1');
  });
});
