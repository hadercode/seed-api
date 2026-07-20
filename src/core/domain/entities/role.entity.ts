export interface RoleProps {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  createdById?: string | null;
}

export class Role {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string | null;
  readonly createdAt: Date;
  private _updatedAt: Date;
  private _deletedAt: Date | null;
  readonly createdById: string | null;

  constructor(props: RoleProps) {
    this.id = props.id;
    this.code = props.code.toUpperCase();
    this.name = props.name;
    this.description = props.description ?? null;
    this.createdAt = props.createdAt ?? new Date();
    this._updatedAt = props.updatedAt ?? new Date();
    this._deletedAt = props.deletedAt ?? null;
    this.createdById = props.createdById ?? null;
  }

  get isDeleted(): boolean {
    return this._deletedAt !== null;
  }
}
