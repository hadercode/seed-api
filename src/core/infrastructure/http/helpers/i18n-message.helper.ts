export type SupportedLanguage = 'es' | 'en';

const dictionary: Record<
  string,
  Record<string, Record<SupportedLanguage, string>>
> = {
  auth: {
    login_success: {
      es: 'Inicio de sesión exitoso',
      en: 'Login successful',
    },
    login_failed: {
      es: 'Credenciales inválidas o cuenta inactiva',
      en: 'Invalid credentials or inactive account',
    },
    token_invalid: {
      es: 'Token de autenticación inválido, alterado o expirado',
      en: 'Authentication token is invalid, altered, or expired',
    },
    token_not_found: {
      es: 'Token de autenticación no encontrado',
      en: 'Authentication token not found',
    },
    forgot_password_sent: {
      es: 'Si el correo electrónico existe en nuestro sistema, se ha enviado un enlace de recuperación.',
      en: 'If the email exists in our system, a recovery link has been sent.',
    },
    reset_password_success: {
      es: 'Contraseña actualizada exitosamente',
      en: 'Password successfully updated',
    },
    reset_token_invalid: {
      es: 'El token de restablecimiento es inválido o ha caducado',
      en: 'Reset token is invalid or has expired',
    },
    user_inactive: {
      es: 'El usuario asociado no está activo',
      en: 'The associated user is not active',
    },
    profile_success: {
      es: 'Perfil obtenido exitosamente',
      en: 'Profile retrieved successfully',
    },
  },
  rbac: {
    forbidden: {
      es: 'No posees los permisos necesarios para realizar esta operación',
      en: 'You do not have the required permissions to perform this operation',
    },
    invalid_session: {
      es: 'Sesión de usuario no válida',
      en: 'Invalid user session',
    },
  },
  common: {
    bad_request: {
      es: 'Petición incorrecta',
      en: 'Bad request',
    },
    internal_error: {
      es: 'Error interno del servidor',
      en: 'Internal server error',
    },
  },
};

export class MessageHelper {
  private static getDefaultLanguage(): SupportedLanguage {
    const envLang = (
      process.env.LANGUAGE ||
      process.env.DEFAULT_LANGUAGE ||
      'es'
    ).toLowerCase();
    return envLang.startsWith('en') ? 'en' : 'es';
  }

  static get(
    module: keyof typeof dictionary,
    key: string,
    overrideLang?: string | null,
  ): string {
    let lang: SupportedLanguage = this.getDefaultLanguage();

    if (overrideLang) {
      const cleanLang = overrideLang.toLowerCase().trim();
      if (cleanLang.startsWith('en')) {
        lang = 'en';
      } else if (cleanLang.startsWith('es')) {
        lang = 'es';
      }
    }

    const moduleDict = dictionary[module];
    if (!moduleDict || !moduleDict[key]) {
      return key;
    }

    return moduleDict[key][lang] || moduleDict[key]['es'] || key;
  }
}
