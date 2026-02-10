import { createApp } from '../../../src/app';

/**
 * App Express sin conectar a MongoDB ni escuchar puerto.
 * Para tests de integración, inyectar un container de test o mockear la conexión.
 */
export function getTestApp() {
  return createApp();
}
