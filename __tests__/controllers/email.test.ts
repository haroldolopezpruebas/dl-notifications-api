import { NextFunction } from 'express';
import supertest from 'supertest';
import app from '../../src/app';
import { mailer } from '../../src/controllers/email.controller';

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

describe('Email Controller Testing', () => {
  beforeAll((done) => {
    server = app.listen(3321);
    request = supertest(app);
    done();
  });

  it('Should test /v1/emails endpoint with status 200', async () => {
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-value-from-mail');
    await request
      .post('/v1/emails')
      .send({
        async: false,
        sender_name: 'Tester',
        from: 'test@walmart.com',
        subject: 'Test subject from jest',
        to: ['test@walmart.com'],
        text: 'This is a test',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(200);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
      });
  });

  it('Should test /v1/emails endpoint with status 202', async () => {
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockResolvedValue('test-value-from-mail');
    await request
      .post('/v1/emails')
      .send({
        async: true,
        sender_name: 'Tester',
        from: 'test@walmart.com',
        subject: 'Test subject from jest',
        to: ['test@walmart.com'],
        text: 'This is a test',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(data.res.statusCode).toBe(202);
        expect(dataObj.success).toBe(true);
        mockFn.mockRestore();
      });
  });

  it('Should test /v1/emails endpoint with status 500', async () => {
    const mockFn = jest.spyOn(mailer, 'sendEmail').mockImplementation(() => {
      throw new Error();
    });
    await request
      .post('/v1/emails')
      .send({
        async: true,
        sender_name: 'Tester',
        from: 'test@walmart.com',
        subject: 'Test subject from jest',
        to: ['test@walmart.com'],
        text: 'This is a test',
      })
      .then((data: any) => {
        const dataObj = JSON.parse(data.res.text);
        expect(dataObj.status).toBe('Error');
        expect(dataObj.statusCode).toBe(500);
        expect(dataObj.message).toBe('Server Error');
        mockFn.mockRestore();
      });
  });

  afterAll((done) => {
    server.close();
    done();
  });
});