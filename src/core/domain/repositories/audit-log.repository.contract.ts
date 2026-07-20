import { AuditLog } from '../entities/audit-log.entity';

export const AUDIT_LOG_REPOSITORY = 'AUDIT_LOG_REPOSITORY';

export interface IAuditLogRepository {
  save(log: AuditLog): Promise<void>;
  getEntitySnapshot(
    entityName: string,
    entityId: string,
  ): Promise<Record<string, any> | null>;
}
