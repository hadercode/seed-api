export class Responses {
  static ok(data: any, message?: string) {
    return {
      status: 'success' as const,
      statusCode: 200,
      message,
      data,
    };
  }

  static created(data: any, message?: string) {
    return {
      status: 'success' as const,
      statusCode: 201,
      message,
      data,
    };
  }

  static noContent() {
    return {
      status: 'success' as const,
      statusCode: 204,
    };
  }

  static badRequest(message: string, data?: any) {
    return {
      status: 'fail' as const,
      statusCode: 400,
      message,
      data,
    };
  }

  static unauthorized(message: string = 'No autorizado') {
    return {
      status: 'fail' as const,
      statusCode: 401,
      message,
    };
  }

  static forbidden(message: string = 'Acceso prohibido') {
    return {
      status: 'fail' as const,
      statusCode: 403,
      message,
    };
  }

  static notFound(message: string = 'Recurso no encontrado') {
    return {
      status: 'fail' as const,
      statusCode: 404,
      message,
    };
  }

  static internalServerError(message: string = 'Error interno del servidor') {
    return {
      status: 'error' as const,
      statusCode: 500,
      message,
    };
  }
}
