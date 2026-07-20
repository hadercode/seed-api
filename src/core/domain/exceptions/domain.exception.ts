export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainException';
  }
}

export class UnauthorizedDomainException extends DomainException {
  constructor(message: string = 'Unauthorized access') {
    super(message);
    this.name = 'UnauthorizedDomainException';
  }
}

export class ForbiddenDomainException extends DomainException {
  constructor(message: string = 'Forbidden access') {
    super(message);
    this.name = 'ForbiddenDomainException';
  }
}
