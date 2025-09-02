import app from '../../src/app';
import supertest from 'supertest';
import { NextFunction } from 'express';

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

describe('Health Controller Testing', () => {
  beforeAll((done) => {
    server = app.listen(3345);
    request = supertest(app);
    done();
  });

  it('Should test /v1/health endpoint with status 200', async () => {
    await request.get('/v1/health').then((data: any) => {
      const dataObj = JSON.parse(data.res.text);
      expect(data.res.statusCode).toBe(200);
      expect(dataObj.server_up).toBe(true);
    });
  });

  afterAll((done) => {
    server.close();
    done();
  });
});