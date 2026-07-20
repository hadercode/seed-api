import { Injectable } from '@nestjs/common';
import { IAuditLogRepository } from '../../domain/repositories/audit-log.repository.contract';
import { AuditLog } from '../../domain/entities/audit-log.entity';

@Injectable()
export class InMemoryAuditLogRepository implements IAuditLogRepository {
  private logs: AuditLog[] = [];
  private snapshots: Map<string, Record<string, any>> = new Map();

  async save(log: AuditLog): Promise<void> {
    this.logs.push(log);
    if (log.newState) {
      const key = `${log.entityName}:${log.entityId}`;
      this.snapshots.set(key, log.newState);
    }
  }

  async getEntitySnapshot(
    entityName: string,
    entityId: string,
  ): Promise<Record<string, any> | null> {
    const key = `${entityName}:${entityId}`;
    return this.snapshots.get(key) || null;
  }

  // Método helper de inspección
  getAllLogs(): AuditLog[] {
    return [...this.logs];
  }
}
