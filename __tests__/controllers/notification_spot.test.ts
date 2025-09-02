import { CosmosClient, ItemResponse } from '@azure/cosmos';
import { NextFunction } from 'express';
import supertest from 'supertest';
import app from '../../src/app';
import { repository } from '../../src/controllers/notification_spot.controller';
import { Spot_Notificacion } from '../../src/models/spot_notification.interface';

let server: any = null;
let request: any = null;

jest.mock('../../src/utils/readfile', () => {
  return jest.fn().mockImplementation(() => {
    return {
      read_file: jest.fn(() => 'some-value-read'),
    };
  });
});

jest.mock('wm-node-auth-dependency', () => ({
  auth_iam: async (req: Request, res: Response, next: NextFunction) => {
    return next();
  },
}));

describe('Notification Spot Controller Testing', () => {
  beforeAll((done) => {
    server = app.listen(3324);
    request = supertest(app);
    done();
  });

  it('Should test GET /v1/notifications_spot/{user} endpoint with status 200', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              query: jest.fn().mockImplementation(() => {
                return {
                  fetchAll: jest.fn().mockImplementation(() => {
                    return Promise.resolve({ resources: [] });
                  }),
                };
              }),
            },
          };
        }),
      };
    });
    repository.client = client;
    await request.get('/v1/notifications_spot/some-test-user').then((data: any) => {
      const dataObj = JSON.parse(data.res.text);
      expect(data.res.statusCode).toBe(200);
      expect(dataObj.success).toBe(true);
      expect(dataObj.count).toBe(0);
      expect(dataObj.notifications).toStrictEqual([]);
    });
  });

  it('Should test GET /v1/notifications_spot/{user} endpoint with status 500', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              query: jest.fn().mockImplementation(() => {
                return {
                  fetchAll: jest.fn().mockImplementation(() => {
                    throw new Error();
                  }),
                };
              }),
            },
          };
        }),
      };
    });
    repository.client = client;
    await request.get('/v1/notifications_spot/some-test-user').then((data: any) => {
      const dataObj = JSON.parse(data.res.text);
      expect(dataObj.status).toBe('Error');
      expect(dataObj.statusCode).toBe(500);
      expect(dataObj.message).toBe('Server Error');
    });
  });

  it('Should test PUT /v1/notifications_spot endpoint with status 201', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            item: jest.fn().mockImplementation(() => {
              return {
                replace: jest.fn().mockImplementation(() => {
                  return new Promise<ItemResponse<Spot_Notificacion>>((resolve, reject) => {
                    resolve({
                      resource: {} as Spot_Notificacion,
                    } as ItemResponse<Spot_Notificacion>);
                  });
                }),
              };
            }),
          };
        }),
      };
    });
    repository.client = client;
    await request
      .put('/v1/notifications_spot')
      .send({
        id: 'some-test-id',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(201);
        expect(dataObj.success).toBe(true);
        expect(dataObj.notification).toStrictEqual({});
      });
  });

  it('Should test PUT /v1/notifications_spot endpoint with status 500', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            item: jest.fn().mockImplementation(() => {
              return {
                replace: jest.fn().mockImplementation(() => {
                  throw new Error();
                }),
              };
            }),
          };
        }),
      };
    });
    repository.client = client;
    await request
      .put('/v1/notifications_spot')
      .send({
        id: 'some-test-id',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(dataObj.status).toBe('Error');
        expect(dataObj.statusCode).toBe(500);
        expect(dataObj.message).toBe('Server Error');
      });
  });

  it('Should test POST /v1/notifications_spot endpoint with status 201', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              create: jest.fn().mockImplementation(() => {
                return new Promise<ItemResponse<Spot_Notificacion>>((resolve, reject) => {
                  resolve({
                    resource: {} as Spot_Notificacion,
                  } as ItemResponse<Spot_Notificacion>);
                });
              }),
            },
          };
        }),
      };
    });
    repository.client = client;
    await request
      .post('/v1/notifications_spot')
      .send({
        type_notification: 'email',
        subject: 'test-subject',
        to: ['test@walmart.com'],
        walmart_users: ['test@walmart.com'],
        text_template: 'This is test template',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(201);
        expect(dataObj.success).toBe(true);
        expect(dataObj.notification).toStrictEqual({});
      });
  });

  it('Should test POST /v1/notifications_spot endpoint with status 500', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              create: jest.fn().mockImplementation(() => {
                throw new Error();
              }),
            },
          };
        }),
      };
    });
    repository.client = client;
    await request
      .post('/v1/notifications_spot')
      .send({
        type_notification: 'email',
        subject: 'test-subject',
        to: ['test@walmart.com'],
        cc: ['test@walmart.com'],
        bcc: ['test@walmart.com'],
        message: 'some-test-message',
        walmart_users: ['test@walmart.com'],
        text_template: 'This is test template',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(dataObj.status).toBe('Error');
        expect(dataObj.statusCode).toBe(500);
        expect(dataObj.message).toBe('Server Error');
      });
  });

  afterAll((done) => {
    server.close();
    done();
  });
});