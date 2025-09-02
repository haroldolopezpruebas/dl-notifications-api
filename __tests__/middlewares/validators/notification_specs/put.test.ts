import supertest from 'supertest';
import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import { validations, sanitations } from '../../../../src/middlewares/validators/notification_specs/put';

let server: any = null;
let request: any = null;

const app = express();
app.use(bodyParser.json());

app.get('/testing-endpoint', validations, sanitations, (req: Request, res: Response) => {
  res.status(200).send('testing-endpoint-called');
});

describe('Middlwares/Validators/Notification_Specs ~ Put Validator Testing', () => {
  beforeAll((done) => {
    server = app.listen(3199);
    request = supertest(app);
    done();
  });

  it('Should validate parameters via body ~ type=email_text ~ With valid values', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        name: 'some-name-value',
        notification_templates: [
          {
            type: 'email_text',
            subject: 'Test subject',
            to: ['test-mail@walmart.com'],
            text_template: 'This is a test template',
          },
        ],
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      })
      // .catch((error: any) => {
      //   console.log(" * * * * "+error)
      //   // expect(data.res.statusCode).toBe(200);
      //   // expect(data.res.text).toBe('testing-endpoint-called');
      // });
  });

  it('Should validate parameters via body ~ type=email_text ~ With missing values in notification_templates', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        name: 'some-name-value',
        notification_templates: [
          {
            type: 'email_text',
            subject: 'Test subject',
            to: ['test-mail@walmart.com'],
          },
        ],
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  it('Should validate parameters via body ~ type=email_html ~ With valid values', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        name: 'some-name-value',
        notification_templates: [
          {
            type: 'email_html',
            subject: 'Test subject',
            to: ['test-mail@walmart.com'],
            html_template: 'This is a test template',
          },
        ],
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  it('Should validate parameters via body ~ type=email_html ~ With missing values in notification_templates', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        name: 'some-name-value',
        notification_templates: [
          {
            type: 'email_html',
            subject: 'Test subject',
            to: ['test-mail@walmart.com'],
          },
        ],
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  it('Should validate parameters via body ~ type=indexed ~ With valid values', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        name: 'some-name-value',
        notification_templates: [
          {
            type: 'indexed',
            index_name: 'test-index-name',
          },
        ],
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  it('Should validate parameters via body ~ type=indexed ~ With missing values in notification_templates', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        name: 'some-name-value',
        notification_templates: [
          {
            type: 'indexed',
          },
        ],
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  it('Should validate parameters via body ~ type=spot ~ With valid values', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        name: 'some-name-value',
        notification_templates: [
          {
            type: 'spot',
            subject: 'Test subject',
            to: ['test-mail@walmart.com'],
            walmart_users: ['test-mail@walmart.com'],
            html_template: 'This is a test template',
          },
        ],
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  afterAll((done) => {
    server.close();
    done();
  });
});