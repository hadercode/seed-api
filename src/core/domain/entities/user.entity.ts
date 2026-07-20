export interface UserProps {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  isActive?: boolean;
  isSuperAdmin?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  createdById?: string | null;
}

export class User {
  readonly id: string;
  readonly email: string;
  private _passwordHash: string;
  readonly firstName: string;
  readonly lastName: string;
  private _isActive: boolean;
  readonly isSuperAdmin: boolean;
  readonly createdAt: Date;
  private _updatedAt: Date;
  private _deletedAt: Date | null;
  readonly createdById: string | null;

  constructor(props: UserProps) {
    this.id = props.id;
    this.email = props.email;
    this._passwordHash = props.passwordHash;
    this.firstName = props.firstName;
    this.lastName = props.lastName;
    this._isActive = props.isActive ?? true;
    this.isSuperAdmin = props.isSuperAdmin ?? false;
    this.createdAt = props.createdAt ?? new Date();
    this._updatedAt = props.updatedAt ?? new Date();
    this._deletedAt = props.deletedAt ?? null;
    this.createdById = props.createdById ?? null;
  }

  get passwordHash(): string {
    return this._passwordHash;
  }

  get isActive(): boolean {
    return this._isActive;
  }

  get isDeleted(): boolean {
    return this._deletedAt !== null;
  }

  get deletedAt(): Date | null {
    return this._deletedAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  updatePassword(newPasswordHash: string): void {
    this._passwordHash = newPasswordHash;
    this._updatedAt = new Date();
  }

  deactivate(): void {
    this._isActive = false;
    this._updatedAt = new Date();
  }

  softDelete(): void {
    this._deletedAt = new Date();
    this._isActive = false;
    this._updatedAt = new Date();
  }
}
