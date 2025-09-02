import supertest from 'supertest';
import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import apiKeyHandler from '../../../src/middlewares/auth/api_key';

let server: any = null;
let request: any = null;

const app = express();
app.use(bodyParser.json());

app.get('/testing-endpoint', apiKeyHandler, (req: Request, res: Response) => {
  res.status(200).send('testing-endpoint-called');
});

describe('Middlwares/Auth ~ Api Key Validator Testing', () => {
  beforeAll((done) => {
    server = app.listen(3113);
    request = supertest(app);
    done();
  });

  it('Should validate api key value via header ~ With valid value', async () => {
    await request
      .get('/testing-endpoint')
      .set({
        'x-api-key-app': 'some-api-value',
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  it('Should validate api key value via header ~ Without sending it', async () => {
    await request.get('/testing-endpoint').then((data: any) => {
      const objData = JSON.parse(data.res.text);
      expect(objData.status).toBe('Error');
      expect(objData.statusCode).toBe(401);
      expect(objData.message).toBe('Unauthenticated');
    });
  });

  afterAll((done) => {
    server.close();
    done();
  });
});
