export interface PasswordResetProps {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt?: Date | null;
  createdAt?: Date;
}

export class PasswordReset {
  readonly id: string;
  readonly userId: string;
  readonly tokenHash: string;
  readonly expiresAt: Date;
  private _usedAt: Date | null;
  readonly createdAt: Date;

  constructor(props: PasswordResetProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.tokenHash = props.tokenHash;
    this.expiresAt = props.expiresAt;
    this._usedAt = props.usedAt ?? null;
    this.createdAt = props.createdAt ?? new Date();
  }

  get isUsed(): boolean {
    return this._usedAt !== null;
  }

  get isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  markAsUsed(): void {
    this._usedAt = new Date();
  }
}
