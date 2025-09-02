import { ItemResponse } from '@azure/cosmos';
import { NextFunction } from 'express';
import handlebars from 'handlebars';
import { mock } from 'jest-mock-extended';
import supertest from 'supertest';
import app from '../../src/app';
import * as ArgosService from '../../src/services/argos.service';
import { mailer, repository } from '../../src/controllers/notifications.controller';
import {
  App,
  EmailHtmlNotification,
  EmailTextNotification,
  IndexedNotification,
  NotificationSpec,
  NotificationTemplate,
  NotificationTemplateType,
  SplunkNotification,
} from '../../src/models/app.interface';
import { Spot_Notificacion } from '../../src/models/spot_notification.interface';
import {elasticSearchClient} from '../../src/controllers/notifications.controller';
import { ApiResponse } from '@elastic/elasticsearch';
import { v4 as uuid } from 'uuid';

let server: any = null;
let request: any = null;

jest.mock('../../src/utils/readfile', () => {
  return jest.fn().mockImplementation(() => {
    return {
      read_file: jest.fn(() => 'some-value-read'),
    };
  });
});

jest.mock('../../src/services/splunk.service', () => {
  return jest.fn().mockImplementation(() => {
    return {
      createLog: jest.fn(() => 'some-value'),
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

jest.mock('@elastic/elasticsearch');

describe('Notifications Controller Testing', () => {
  beforeAll((done) => {
    server = app.listen(3325);
    request = supertest(app);
    done();
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 401 ~ With undefined app for x-api-key-app', async () => {
    let mockApp: App;
    const mockFn = jest.spyOn(repository, 'getApp').mockImplementation(async () => {
      return mockApp;
    });
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': 'some-api-value',
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(dataObj.status).toBe('Error');
        expect(dataObj.statusCode).toBe(401);
        expect(dataObj.message).toBe('Invalid API key');
        mockFn.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 404 ~ With notificationTemplates < 1', async () => {
    const mockApp = mock<App>();
    mockApp.notification_specs = [];
    const mockFn = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(dataObj.status).toBe('Error');
        expect(dataObj.statusCode).toBe(404);
        expect(dataObj.message).toBe('Notification spec not found');
        mockFn.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an email text template', async () => {
    let mockNotiTemplate = mock<EmailTextNotification>();
    mockNotiTemplate.type = NotificationTemplateType.EMAIL_TEXT;
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.cc = ['test-cc'];
    mockNotiTemplate.text_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an email text template ~ Sending cc as undefined', async () => {
    let mockNotiTemplate = mock<EmailTextNotification>();
    mockNotiTemplate.type = NotificationTemplateType.EMAIL_TEXT;
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.cc = undefined as any;
    mockNotiTemplate.text_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
        recipients: ['test1@mail.com'],
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an email html template', async () => {
    let mockNotiTemplate = mock<EmailHtmlNotification>();
    mockNotiTemplate.type = NotificationTemplateType.EMAIL_HTML;
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.cc = ['test-cc'];
    mockNotiTemplate.html_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an email text template ~ Sending cc as undefined', async () => {
    let mockNotiTemplate = mock<EmailHtmlNotification>();
    mockNotiTemplate.type = NotificationTemplateType.EMAIL_HTML;
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.cc = undefined as any;
    mockNotiTemplate.html_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
        recipients: ['test1@mail.com', 'test2@mail.com', 'test3@mail.com'],
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an indexed template', async () => {
    let mockNotiTemplate = mock<IndexedNotification>();
    mockNotiTemplate.type = NotificationTemplateType.INDEXED;
    mockNotiTemplate.index_name = 'test-index-name';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    const mockApiRes = mock<ApiResponse>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(elasticSearchClient, 'createDocument').mockResolvedValue(mockApiRes);
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an spot template ~ With type_notification=spot', async () => {
    let mockNotiTemplate = mock<Spot_Notificacion>();
    mockNotiTemplate.type = NotificationTemplateType.SPOT;
    mockNotiTemplate.walmart_users = ['test-walmart-user'];
    mockNotiTemplate.type_notification = 'spot';
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.html_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an spot template ~ With type_notification=spot ~ Testing catch block', async () => {
    let mockNotiTemplate = mock<Spot_Notificacion>();
    mockNotiTemplate.type = NotificationTemplateType.SPOT;
    mockNotiTemplate.walmart_users = ['test-walmart-user'];
    mockNotiTemplate.type_notification = 'spot';
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.html_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockImplementation(() => {
      throw new Error();
    });
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(500);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an spot template ~ With type_notification=email', async () => {
    let mockNotiTemplate = mock<Spot_Notificacion>();
    mockNotiTemplate.type = NotificationTemplateType.SPOT;
    mockNotiTemplate.walmart_users = undefined as any;
    mockNotiTemplate.type_notification = 'email';
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.html_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an spot template ~ With type_notification=both', async () => {
    let mockNotiTemplate = mock<Spot_Notificacion>();
    mockNotiTemplate.type = NotificationTemplateType.SPOT;
    mockNotiTemplate.walmart_users = undefined as any;
    mockNotiTemplate.type_notification = 'both';
    mockNotiTemplate.subject = 'test-subject';
    mockNotiTemplate.to = ['test-to'];
    mockNotiTemplate.html_template = 'test-text-template {{location}}';

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-return-value-from-send-email');
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const template = handlebars.compile('test-text-template {{location}}');
    const mockFn3 = jest.spyOn(handlebars, 'compile').mockReturnValue(template);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        location: 'tests',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
        mockFn3.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an splunk template', async () => {
    let mockNotiTemplate = mock<SplunkNotification>();
    mockNotiTemplate.type = NotificationTemplateType.SPLUNK;
    mockNotiTemplate.application_name = "dl-notifications-api";
    mockNotiTemplate.endpoint = "/v1/health";
    mockNotiTemplate.action = "GET";
    mockNotiTemplate.response_http_status_code = 200;
    mockNotiTemplate.response_http_status_code_type = 200;
    mockNotiTemplate.user_id = "test-user";
    mockNotiTemplate.request_id = "test-request-id";

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];
    const mockFn2 = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
      })
      .send({
        "application_name": "dl-notifications-api",
        "time": "2024-01-03T17:26:14.870440893Z",
        "duration": "1",
        "endpoint": "/v1/health",
        "action": "GET",
        "response_http_status_code": "200",
        "response_http_status_code_type": "200",
        "response_bytes_size": "",
        "user_id": "",
        "request_id": "",
        "label": ""
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn2.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 202 ~ Sending an argos template', async () => {
    let mockNotiTemplate = mock<NotificationTemplate>();
    mockNotiTemplate.type = NotificationTemplateType.ARGOSAUDIT;

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];

    const mockFn = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    const mockFn2 = jest.spyOn(ArgosService, 'postAuditLog').mockResolvedValue(() => { return true; });
    
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
        'wm_sec.auth_token': 'test-tkn'
      })
      .send({
        "api_base_url": "https://localhost:5000",
        "api_method": "GET",
        "api_endpoint": "/v1/health",
        "api_request_body": "",
        "api_request_headers": "",
        "api_response_status_code": "200",
        "user_name": "vn53xhn",
        "user_mail": "marvin.calderon@walmart.com",
        "user_login_id": "vn53xhn"
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
        mockFn2.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 400 ~ Sending an argos template with empty recipients', async () => {
    let mockNotiTemplate = mock<NotificationTemplate>();
    mockNotiTemplate.type = NotificationTemplateType.ARGOSAUDIT;

    let mockNotiSpec = mock<NotificationSpec>();
    mockNotiSpec.name = 'some-notispec-value';
    mockNotiSpec.notification_templates = [mockNotiTemplate];

    const mockApp = mock<App>();
    mockApp.notification_specs = [mockNotiSpec];

    const mockFn = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid(),
        'wm_sec.auth_token': 'test-tkn',
        'recipients': 'invalid-value,invalid_value'
      })
      .send({
        "api_base_url": "https://localhost:5000",
        "api_method": "GET",
        "api_endpoint": "/v1/health",
        "api_request_body": "",
        "api_request_headers": "",
        "api_response_status_code": "200",
        "user_name": "vn53xhn",
        "user_mail": "marvin.calderon@walmart.com",
        "user_login_id": "vn53xhn"
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(400);
        mockFn.mockRestore();
      });
  });

  it('Should test /v1/notifications/{notification_spec} endpoint with status 401 ~ Sending an undefined app', async () => {
    
    let mockApp: any = undefined;
    const mockFn = jest.spyOn(repository, 'getApp').mockResolvedValue(mockApp);
    
    await request
      .post('/v1/notifications/some-notispec-value')
      .set({
        'x-api-key-app': uuid()
      })
      .send({
        location: 'tests'
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(401);
        mockFn.mockRestore();
      });
  });

  afterAll((done) => {
    server.close();
    done();
  });
});