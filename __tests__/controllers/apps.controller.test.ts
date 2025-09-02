import { Request, Response, NextFunction } from 'express';
import AppsRepository, {
  getApp,
  createApp,
  updateApp,
  mockApp,
} from './../../src/repositories/__mocks__/apps.repository';
jest.mock('../../src/repositories/apps.repository');

import { App, NotificationTemplate, NotificationTemplateType } from './../../src/models/app.interface';
import request from 'supertest';
import app from '../../src/app';

import { read_file } from '../../src/utils/__mocks__/readfile';
jest.mock('../../src/utils/readfile');

let server: any = null;

jest.mock('wm-node-auth-dependency', () => ({
  auth_iam: async (req: Request, res: Response, next: NextFunction) => {
    req['user_id'] = 'test';
    return next();
  },
}));

describe('Apps controller', () => {
  beforeAll((done) => {
    server = app.listen(3100);
    done()
  });

  beforeEach(() => {
    AppsRepository.mockClear();
    getApp.mockClear();
    createApp.mockClear();
    updateApp.mockClear();
    read_file.mockClear();
  });


  it('should test GET get success', async () => {
    const res = await request(app)
      .get('/v1/apps?page_size=20')
      .set('filters', '{store_nbr:{$eq:200}}')
      .set('x-continuation-token', 'eyJvZmZzZXQiOjIwfQ==')
      .set('columns', "{'id'}")
      .set('order', "{$DESC{'id'}}")
      .set('distinct', 'true')
      .send();
    expect(res.status).toEqual(200); 
  });

  it('should test GET get error', async () => {
    const res = await request(app)
      .get('/v1/apps')
      .send();

    expect(res.status).toEqual(500);
  });

  it('should test GET by Id success', async () => {
    const res = await request(app)
      .get('/v1/apps/some-id')
      .send();

    expect(res.status).toEqual(200);    
    expect(JSON.parse(res.text)).toEqual({
      success: true,
      app: mockApp,
    });
  });

  it('should test GET by Id get error', async () => {
    const res = await request(app)
      .get('/v1/apps/some-id')
      .send();

    expect(res.status).toEqual(500);
  });

  it('should register a new app', async () => {
    const res = await request(app)
      .post('/v1/apps')
      .send({
        app_name: 'app',
        app_group: 'group',
        notification_specs: [{
          name: "test",
          notification_templates: [{
            type: NotificationTemplateType.EMAIL_HTML
          }] as NotificationTemplate[]
        }]
      } as App);
    expect(JSON.parse(res.text)).toEqual({
      success: true,
      api_key: mockApp.id,
    });
    expect(res.status).toEqual(201);
  });

  it('should test POST a new app Throwing error 500 from createApp', async () => {
    const res = await request(app)
      .post('/v1/apps')
      .send({
        app_name: 'app',
        app_group: 'group',
      } as App);

    expect(res.status).toEqual(500);
  });

  it('should test PATCH by Id success', async () => {
    const res = await request(app)
      .patch('/v1/apps/some-id')
      .send({
        app_name: 'test',
        app_group: 'group',        
        notification_specs: [{
          name: "test",
          notification_templates: [{
            type: NotificationTemplateType.EMAIL_HTML
          }] as NotificationTemplate[]
        }]
      } as App);
    expect(res.status).toEqual(200); 
  });

  it('should test PATCH by Id get error', async () => {
    const res = await request(app)
      .patch('/v1/apps/some-id')
      .send();

    expect(res.status).toEqual(500);
  });

  it('should test PATCH by Id success', async () => {
    const res = await request(app)
      .delete('/v1/apps/some-id')
      .send();
    expect(res.status).toEqual(200); 
  });

  it('should test PATCH by Id get error', async () => {
    const res = await request(app)
      .delete('/v1/apps/some-id')
      .send();

    expect(res.status).toEqual(500);
  });

  afterAll((done) => {
    server && server.close();
    done();
  });
  
});
