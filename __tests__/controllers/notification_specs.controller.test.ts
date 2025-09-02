import { ItemResponse } from '@azure/cosmos';
import { NextFunction } from 'express';
import { mock } from 'jest-mock-extended';
import supertest from 'supertest';
import app from '../../src/app';
import { repository, elasticSearchClient } from '../../src/controllers/notification_specs.controller';
import { App, NotificationTemplateType } from '../../src/models/app.interface';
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

jest.mock('@azure/cosmos', () => {
  const originalModule = jest.requireActual('@azure/cosmos');
  return {
    __esModule: true,
    ...originalModule,
    CosmosClient: jest.fn().mockImplementation(() => {
      return {
        database: jest.fn().mockImplementation(() => {
          return {
            container: jest.fn(() => {
              return {
                item: jest.fn().mockImplementation(() => {
                  return {
                    read: jest.fn(),
                    replace: jest.fn().mockImplementation(() => {
                      return new Promise<ItemResponse<Spot_Notificacion>>((resolve, reject) => {
                        resolve({
                          resource: {} as Spot_Notificacion,
                        } as ItemResponse<Spot_Notificacion>);
                      });
                    }),
                  };
                }),
                items: {
                  create: jest.fn().mockImplementation(() => {
                    return new Promise<ItemResponse<Spot_Notificacion>>((resolve, reject) => {
                      resolve({
                        resource: {} as Spot_Notificacion,
                      } as ItemResponse<Spot_Notificacion>);
                    });
                  }),
                  query: jest.fn().mockImplementation(() => {
                    return {
                      fetchNext: jest.fn(),
                      fetchAll: jest.fn(),
                    };
                  }),
                },
              };
            }),
          };
        }),
      };
    }),
  };
});

jest.mock('wm-node-auth-dependency', () => ({
  auth_iam: async (req: Request, res: Response, next: NextFunction) => {
    return next();
  },
}));

describe('Notification Specs Controller Testing', () => {
  beforeAll((done) => {
    server = app.listen(3323);
    request = supertest(app);
    done();
  });

  it('Should test PUT /v1/notification_specs endpoint with status 401', async () => {
    let mockApp: App;
    const mockFn = jest.spyOn(repository, 'getApp').mockImplementation(async () => {
      return mockApp;
    });
    await request
      .put('/v1/notification_specs')
      .set({
        'x-api-key-app': 'some-test-id',
      })
      .send({
        name: 'some-test-name',
        notification_templates: [
          {
            type: 'email_text',
            subject: 'Test subject',
            to: ['test@walmart.com'],
            text_template: 'This is a test template',
          },
        ],
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(dataObj.status).toBe('Error');
        expect(dataObj.statusCode).toBe(401);
        expect(dataObj.message).toBe('Invalid API key');
        mockFn.mockRestore();
      });
  });

  it('Should test PUT /v1/notification_specs endpoint with status 201', async () => {
    const mockApp = mock<App>();
    mockApp.notification_specs = [
      {
        name: 'some-test-name-v2',
        notification_templates: [
          {
            type: NotificationTemplateType.EMAIL_TEXT,
          },
        ],
      },
    ];
    const mockFn = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    await request
      .put('/v1/notification_specs')
      .set({
        'x-api-key-app': 'some-test-id',
      })
      .send({
        name: 'some-test-name',
        notification_templates: [
          {
            type: 'email_text',
            subject: 'Test subject',
            to: ['test@walmart.com'],
            text_template: 'This is a test template',
          },
        ],
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(201);
        expect(dataObj.success).toBe(true);
        expect(dataObj.notification_spec).toBe('some-test-name');
        mockFn.mockRestore();
      });
  });

  it('Should test PUT /v1/notification_specs endpoint with status 404 ~ Sending notification_spec=indexed not exists', async () => {
    const mockApp = mock<App>();
    mockApp.notification_specs = [
      {
        name: 'some-test-name-v2',
        notification_templates: [
          {
            type: NotificationTemplateType.INDEXED,
          },
        ],
      },
    ];
    const mockFn = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const mockFn2 = jest.spyOn(elasticSearchClient, 'indexExists').mockResolvedValue(false);
    await request
      .put('/v1/notification_specs')
      .set({
        'x-api-key-app': 'some-test-id',
      })
      .send({
        name: 'some-test-name',
        notification_templates: [
          {
            type: 'indexed',
            index_name: 'Test index',
          },
        ],
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(dataObj.status).toBe('Error');
        expect(dataObj.statusCode).toBe(404);
        expect(dataObj.message).toBe("The index 'Test index' does not exist");
        mockFn.mockRestore();
        mockFn2.mockRestore();
      });
  });

  it('Should test PUT /v1/notification_specs endpoint with status 201 ~ Sending notification_spec=indexed exists', async () => {
    const mockApp = mock<App>();
    mockApp.notification_specs = [
      {
        name: 'some-test-name-v2',
        notification_templates: [
          {
            type: NotificationTemplateType.INDEXED,
          },
        ],
      },
    ];
    const mockFn = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const mockFn2 = jest.spyOn(elasticSearchClient, 'indexExists').mockResolvedValue(true);
    await request
      .put('/v1/notification_specs')
      .set({
        'x-api-key-app': 'some-test-id',
      })
      .send({
        name: 'some-test-name',
        notification_templates: [
          {
            type: 'indexed',
            index_name: 'Test index',
          },
        ],
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(201);
        expect(dataObj.success).toBe(true);
        expect(dataObj.notification_spec).toBe('some-test-name');
        mockFn.mockRestore();
        mockFn2.mockRestore();
      });
  });

  afterAll((done) => {
    server.close();
    done();
  });
});