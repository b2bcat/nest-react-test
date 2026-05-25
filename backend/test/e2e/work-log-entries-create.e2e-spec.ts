import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createE2eApp } from '../helpers/e2e-app.helper';
import { loginAs } from '../helpers/auth.helper';

describe('Work log entries create (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let workTypeId: string;

  beforeAll(async () => {
    app = await createE2eApp();
    const pass = process.env.SEED_FOREMAN_PASSWORD ?? 'foreman123';
    token = await loginAs(app, 'foreman', pass);
    const wt = await request(app.getHttpServer())
      .get('/api/work-types')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    workTypeId = wt.body[0].id;
  });

  afterAll(async () => {
    await app.close();
  });

  it('creates a valid entry', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const res = await request(app.getHttpServer())
      .post('/api/work-log-entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        performedOn: today,
        workTypeId,
        volume: 2,
        unit: 'шт.',
        executorName: 'Иванов Иван',
      })
      .expect(201);

    expect(res.body.volume).toBe(2);
    expect(res.body.createdById).toBeDefined();

    await request(app.getHttpServer())
      .delete(`/api/work-log-entries/${res.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });

  it('rejects future performedOn', async () => {
    await request(app.getHttpServer())
      .post('/api/work-log-entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        performedOn: '2099-12-31',
        workTypeId,
        volume: 1,
        unit: 'м³',
        executorName: 'Test Worker',
      })
      .expect(400);
  });

  it('rejects invalid workTypeId', async () => {
    const today = new Date().toISOString().slice(0, 10);
    await request(app.getHttpServer())
      .post('/api/work-log-entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        performedOn: today,
        workTypeId: '00000000-0000-0000-0000-000000000000',
        volume: 1,
        unit: 'м³',
        executorName: 'Test Worker',
      })
      .expect(400);
  });
});
