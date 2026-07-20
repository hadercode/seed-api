import { IAuditLogRepository } from '../../domain/repositories/audit-log.repository.contract';
import { AuditLog, AuditAction } from '../../domain/entities/audit-log.entity';

export interface RecordAuditLogCommand {
  id: string;
  userId?: string | null;
  action: AuditAction;
  entityName: string;
  entityId: string;
  previousState?: Record<string, any> | null;
  newState?: Record<string, any> | null;
  payload?: Record<string, any> | null;
  ipAddress: string;
  userAgent?: string | null;
}

export class RecordAuditLogUseCase {
  constructor(private readonly auditLogRepository: IAuditLogRepository) {}

  async execute(command: RecordAuditLogCommand): Promise<void> {
    const log = new AuditLog({
      id: command.id,
      userId: command.userId,
      action: command.action,
      entityName: command.entityName,
      entityId: command.entityId,
      previousState: command.previousState,
      newState: command.newState,
      payload: command.payload,
      ipAddress: command.ipAddress,
      userAgent: command.userAgent,
    });

    await this.auditLogRepository.save(log);
  }
}
