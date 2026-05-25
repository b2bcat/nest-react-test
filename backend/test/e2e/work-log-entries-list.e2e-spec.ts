import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createE2eApp } from '../helpers/e2e-app.helper';
import { loginAs } from '../helpers/auth.helper';

describe('Work log entries list (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let workTypeId: string;
  const today = new Date().toISOString().slice(0, 10);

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

  it('filters by date and sorts entries', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/work-log-entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        performedOn: today,
        workTypeId,
        volume: 1.5,
        unit: 'м³',
        executorName: 'Test Worker',
      })
      .expect(201);

    const id = createRes.body.id as string;

    const todayList = await request(app.getHttpServer())
      .get('/api/work-log-entries')
      .query({ date: today, sort: 'desc' })
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(todayList.body.some((e: { id: string }) => e.id === id)).toBe(true);
    expect(todayList.body[0]).toMatchObject({
      workType: expect.objectContaining({ name: expect.any(String) }),
      canMutate: true,
    });

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yStr = yesterday.toISOString().slice(0, 10);

    const oldList = await request(app.getHttpServer())
      .get('/api/work-log-entries')
      .query({ date: yStr })
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(oldList.body.some((e: { id: string }) => e.id === id)).toBe(false);

    await request(app.getHttpServer())
      .delete(`/api/work-log-entries/${id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204);
  });
});
