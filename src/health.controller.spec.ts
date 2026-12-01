import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('reports the service as healthy', () => {
    const controller = new HealthController();
    const result = controller.check();

    expect(result.status).toBe('ok');
    expect(result.uptime).toBeGreaterThanOrEqual(0);
    expect(typeof result.timestamp).toBe('string');
  });
});
