import { Role } from './role.entity';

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
  roles?: Role[];
}

export class User {
  readonly id: string;
  readonly email: string;
  private _passwordHash: string;
  private _firstName: string;
  private _lastName: string;
  private _isActive: boolean;
  readonly isSuperAdmin: boolean;
  readonly createdAt: Date;
  private _updatedAt: Date;
  private _deletedAt: Date | null;
  readonly createdById: string | null;
  private _roles: Role[];

  constructor(props: UserProps) {
    this.id = props.id;
    this.email = props.email;
    this._passwordHash = props.passwordHash;
    this._firstName = props.firstName;
    this._lastName = props.lastName;
    this._isActive = props.isActive ?? true;
    this.isSuperAdmin = props.isSuperAdmin ?? false;
    this.createdAt = props.createdAt ?? new Date();
    this._updatedAt = props.updatedAt ?? new Date();
    this._deletedAt = props.deletedAt ?? null;
    this.createdById = props.createdById ?? null;
    this._roles = props.roles ?? [];
  }

  get firstName(): string {
    return this._firstName;
  }

  get lastName(): string {
    return this._lastName;
  }

  get fullName(): string {
    return `${this._firstName} ${this._lastName}`;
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

  get roles(): Role[] {
    return this._roles;
  }

  updatePassword(newPasswordHash: string): void {
    this._passwordHash = newPasswordHash;
    this._updatedAt = new Date();
  }

  activate(newPasswordHash?: string): void {
    this._isActive = true;
    if (newPasswordHash) {
      this._passwordHash = newPasswordHash;
    }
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

  updateDetails(firstName: string, lastName: string, roles?: Role[]): void {
    this._firstName = firstName;
    this._lastName = lastName;
    if (roles !== undefined) {
      this._roles = roles;
    }
    this._updatedAt = new Date();
  }

  assignRoles(roles: Role[]): void {
    this._roles = roles;
    this._updatedAt = new Date();
  }
}

