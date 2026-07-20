import { MessageHelper } from './i18n-message.helper';

describe('MessageHelper i18n', () => {
  const originalEnv = process.env.LANGUAGE;

  afterEach(() => {
    process.env.LANGUAGE = originalEnv;
  });

  it('debe retornar mensajes en español por defecto si no se especifica override ni env', () => {
    delete process.env.LANGUAGE;
    const msg = MessageHelper.get('auth', 'login_success');
    expect(msg).toBe('Inicio de sesión exitoso');
  });

  it('debe retornar mensajes en inglés si process.env.LANGUAGE="en"', () => {
    process.env.LANGUAGE = 'en';
    const msg = MessageHelper.get('auth', 'login_success');
    expect(msg).toBe('Login successful');
  });

  it('debe priorizar el override de idioma enviado por la petición HTTP sobre el .env', () => {
    process.env.LANGUAGE = 'es';
    const msg = MessageHelper.get('auth', 'login_success', 'en');
    expect(msg).toBe('Login successful');
  });
});
