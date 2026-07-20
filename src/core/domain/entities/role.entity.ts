export interface RoleProps {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  createdById?: string | null;
}

export class Role {
  readonly id: string;
  readonly code: string;
  private _name: string;
  private _description: string | null;
  private _isActive: boolean;
  readonly createdAt: Date;
  private _updatedAt: Date;
  private _deletedAt: Date | null;
  readonly createdById: string | null;

  constructor(props: RoleProps) {
    this.id = props.id;
    this.code = props.code.toUpperCase();
    this._name = props.name;
    this._description = props.description ?? null;
    this._isActive = props.isActive ?? true;
    this.createdAt = props.createdAt ?? new Date();
    this._updatedAt = props.updatedAt ?? new Date();
    this._deletedAt = props.deletedAt ?? null;
    this.createdById = props.createdById ?? null;
  }

  get name(): string {
    return this._name;
  }

  get description(): string | null {
    return this._description;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get deletedAt(): Date | null {
    return this._deletedAt;
  }

  get isDeleted(): boolean {
    return this._deletedAt !== null;
  }

  updateDetails(name: string, description?: string | null): void {
    this._name = name;
    this._description =
      description !== undefined ? description : this._description;
    this._updatedAt = new Date();
  }

  setActiveStatus(isActive: boolean): void {
    this._isActive = isActive;
    this._updatedAt = new Date();
  }

  softDelete(): void {
    this._deletedAt = new Date();
    this._updatedAt = new Date();
  }
}
