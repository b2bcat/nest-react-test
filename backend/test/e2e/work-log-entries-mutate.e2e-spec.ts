import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createE2eApp } from '../helpers/e2e-app.helper';
import { loginAs } from '../helpers/auth.helper';

describe('Work log entries mutate (e2e)', () => {
  let app: INestApplication;
  let foremanToken: string;
  let adminToken: string;
  let workTypeId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    foremanToken = await loginAs(
      app,
      'foreman',
      process.env.SEED_FOREMAN_PASSWORD ?? 'foreman123',
    );
    adminToken = await loginAs(
      app,
      'admin',
      process.env.SEED_ADMIN_PASSWORD ?? 'admin123',
    );
    const wt = await request(app.getHttpServer())
      .get('/api/work-types')
      .set('Authorization', `Bearer ${foremanToken}`)
      .expect(200);
    workTypeId = wt.body[0].id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET by id returns entry with canMutate', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const created = await request(app.getHttpServer())
      .post('/api/work-log-entries')
      .set('Authorization', `Bearer ${foremanToken}`)
      .send({
        performedOn: today,
        workTypeId,
        volume: 3,
        unit: 'м²',
        executorName: 'Петров Пётр',
      })
      .expect(201);

    const got = await request(app.getHttpServer())
      .get(`/api/work-log-entries/${created.body.id}`)
      .set('Authorization', `Bearer ${foremanToken}`)
      .expect(200);

    expect(got.body.canMutate).toBe(true);
    expect(got.body.workType.name).toBeDefined();

    await request(app.getHttpServer())
      .delete(`/api/work-log-entries/${created.body.id}`)
      .set('Authorization', `Bearer ${foremanToken}`)
      .expect(204);
  });

  it('returns 403 when foreman mutates admin entry', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const adminEntry = await request(app.getHttpServer())
      .post('/api/work-log-entries')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        performedOn: today,
        workTypeId,
        volume: 1,
        unit: 'т',
        executorName: 'Admin Worker',
      })
      .expect(201);

    const id = adminEntry.body.id as string;

    await request(app.getHttpServer())
      .patch(`/api/work-log-entries/${id}`)
      .set('Authorization', `Bearer ${foremanToken}`)
      .send({ volume: 99 })
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/api/work-log-entries/${id}`)
      .set('Authorization', `Bearer ${foremanToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/api/work-log-entries/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);
  });
});
