import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { loginAs } from '../helpers/auth.helper';

describe('Work types (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    token = await loginAs(app, 'foreman', process.env.SEED_FOREMAN_PASSWORD ?? 'foreman123');
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns at least 5 seeded work types', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/work-types')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.length).toBeGreaterThanOrEqual(5);
  });
});
