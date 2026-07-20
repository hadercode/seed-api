export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'EXPORT';

export interface AuditLogProps {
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
  createdAt?: Date;
}

export class AuditLog {
  readonly id: string;
  readonly userId: string | null;
  readonly action: AuditAction;
  readonly entityName: string;
  readonly entityId: string;
  readonly previousState: Record<string, any> | null;
  readonly newState: Record<string, any> | null;
  readonly payload: Record<string, any> | null;
  readonly ipAddress: string;
  readonly userAgent: string | null;
  readonly createdAt: Date;

  constructor(props: AuditLogProps) {
    this.id = props.id;
    this.userId = props.userId ?? null;
    this.action = props.action;
    this.entityName = props.entityName;
    this.entityId = props.entityId;
    this.previousState = props.previousState ?? null;
    this.newState = props.newState ?? null;
    this.payload = props.payload ?? null;
    this.ipAddress = props.ipAddress;
    this.userAgent = props.userAgent ?? null;
    this.createdAt = props.createdAt ?? new Date();
  }
}
