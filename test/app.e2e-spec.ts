import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';

describe('CourseHub API (e2e)', () => {
  let app: INestApplication;

  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const firstEmail = `e2e-${suffix}@coursehub.test`;
  const secondEmail = `e2e-other-${suffix}@coursehub.test`;
  const password = 'Password123!';

  let token = '';
  let secondToken = '';
  let courseId: number;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    if (app) await app.close();
  });

  it('exposes a health endpoint outside the API version', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);

    expect(response.body.status).toBe('ok');
  });

  it('lists courses with pagination metadata', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/courses')
      .expect(200);

    expect(Array.isArray(response.body.items)).toBe(true);
    expect(response.body.meta).toBeDefined();
  });

  it('rejects anonymous course creation', async () => {
    await request(app.getHttpServer())
      .post('/v1/courses')
      .send({ title: 'Anonymous', level: 'beginner' })
      .expect(401);
  });

  it('registers, logs in and returns the persisted role', async () => {
    await request(app.getHttpServer())
      .post('/v1/auth/register')
      .send({ email: firstEmail, password })
      .expect(201);

    const login = await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ email: firstEmail, password })
      .expect(200);

    token = login.body.accessToken;
    expect(typeof token).toBe('string');

    const me = await request(app.getHttpServer())
      .get('/v1/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(me.body.email).toBe(firstEmail);
    expect(me.body.role).toBe('student');
  });

  it('creates a course owned by the authenticated user', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/courses')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'E2E Course', level: 'beginner' })
      .expect(201);

    courseId = response.body.id;
    expect(response.body.title).toBe('e2e course');
    expect(response.body.createdByUserId).toBeDefined();
  });

  it('prevents a different user from editing the course', async () => {
    await request(app.getHttpServer())
      .post('/v1/auth/register')
      .send({ email: secondEmail, password })
      .expect(201);

    const login = await request(app.getHttpServer())
      .post('/v1/auth/login')
      .send({ email: secondEmail, password })
      .expect(200);

    secondToken = login.body.accessToken;

    await request(app.getHttpServer())
      .patch(`/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${secondToken}`)
      .send({ title: 'Hacked', level: 'advanced' })
      .expect(403);
  });

  it('prevents a student from deleting a course', async () => {
    await request(app.getHttpServer())
      .delete(`/v1/courses/${courseId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('returns a consistent error payload for missing resources', async () => {
    const response = await request(app.getHttpServer())
      .get('/v1/courses/99999999')
      .expect(404);

    expect(response.body).toMatchObject({
      statusCode: 404,
      error: 'NotFoundException',
      path: '/v1/courses/99999999',
    });
    expect(response.body.message).toBeDefined();
    expect(response.body.timestamp).toBeDefined();
  });

  it('serves the courses GraphQL query', async () => {
    const response = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ courses { id title } }' })
      .expect(200);

    expect(Array.isArray(response.body.data.courses)).toBe(true);
  });

  it('returns structured GraphQL errors', async () => {
    const response = await request(app.getHttpServer())
      .post('/graphql')
      .send({ query: '{ course(id: "not-a-number") { id } }' })
      .expect(200);

    expect(Array.isArray(response.body.errors)).toBe(true);
    expect(response.body.errors[0].extensions.code).toBeDefined();
  });
});
