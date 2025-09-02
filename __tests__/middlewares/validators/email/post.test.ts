import supertest from 'supertest';
import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import validations from '../../../../src/middlewares/validators/email/post';

let server: any = null;
let request: any = null;

const app = express();
app.use(bodyParser.json());

app.get('/testing-endpoint', validations, (req: Request, res: Response) => {
  res.status(200).send('testing-endpoint-called');
});

describe('Middlwares/Validators/Email ~ Post Validator Testing', () => {
  beforeAll((done) => {
    server = app.listen(3112);
    request = supertest(app);
    done();
  });

  it('Should validate parameters via body ~ With valid values', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        async: false,
        sender_name: 'Marvin',
        from: 'Marvin.Calderon@walmart.com',
        subject: 'Test subject from postman',
        to: ['Marvin.Calderon@walmart.com'],
        text: 'This is a test',
      })
      .then((data: any) => {
        expect(data.res.statusCode).toBe(200);
        expect(data.res.text).toBe('testing-endpoint-called');
      });
  });

  it('Should validate parameters via body ~ With async attribute missing', async () => {
    await request
      .get('/testing-endpoint')
      .send({
        sender_name: 'Marvin',
        from: 'Marvin.Calderon@walmart.com',
        subject: 'Test subject from postman',
        to: ['Marvin.Calderon@walmart.com'],
        text: 'This is a test',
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
