export interface PermissionProps {
  id: string;
  code: string;
  module: string;
  description?: string | null;
  createdAt?: Date;
}

export class Permission {
  readonly id: string;
  readonly code: string;
  readonly module: string;
  readonly description: string | null;
  readonly createdAt: Date;

  constructor(props: PermissionProps) {
    this.id = props.id;
    this.code = props.code;
    this.module = props.module;
    this.description = props.description ?? null;
    this.createdAt = props.createdAt ?? new Date();
  }
}
