import { RecordAuditLogUseCase } from './record-audit-log.use-case';
import { IAuditLogRepository } from '../../domain/repositories/audit-log.repository.contract';
import { AuditAction } from '../../domain/entities/audit-log.entity';

describe('RecordAuditLogUseCase', () => {
  let useCase: RecordAuditLogUseCase;
  let auditLogRepository: jest.Mocked<IAuditLogRepository>;

  beforeEach(() => {
    auditLogRepository = {
      save: jest.fn().mockResolvedValue(undefined),
      getEntitySnapshot: jest.fn().mockResolvedValue(null),
    };
    useCase = new RecordAuditLogUseCase(auditLogRepository);
  });

  it('debe registrar exitosamente un log de auditoría en el repositorio', async () => {
    const command = {
      id: 'log-1',
      userId: 'u1',
      action: 'UPDATE' as AuditAction,
      entityName: 'User',
      entityId: 'u2',
      previousState: { name: 'Old' },
      newState: { name: 'New' },
      payload: { reason: 'Name update' },
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0',
    };

    await useCase.execute(command);

    expect(auditLogRepository.save).toHaveBeenCalledTimes(1);
    const savedLog = auditLogRepository.save.mock.calls[0][0];
    expect(savedLog.id).toBe('log-1');
    expect(savedLog.userId).toBe('u1');
    expect(savedLog.action).toBe('UPDATE');
    expect(savedLog.entityName).toBe('User');
    expect(savedLog.ipAddress).toBe('127.0.0.1');
  });
});
