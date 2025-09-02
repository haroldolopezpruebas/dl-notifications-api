import { SendEmailRequest } from './../../src/models/email.interface';
import Mailer from './../../src/services/mailer.service';
import Mail from 'nodemailer/lib/mailer';

describe('Mailer service', () => {
  it('Should call the mailer to send an email', async () => {
    const mailerTransport = {} as Mail;
    mailerTransport.sendMail = jest.fn();
    const mailer = new Mailer(mailerTransport);

    await mailer.sendEmail({
      async: true,
      sender_name: 'Juan',
      from: `juan@mail.com`,
      sender: 'mail@mail.com',
      to: ['mail@mail.com'],
      cc: ['mail@mail.com'],
      bcc: ['mail@mail.com'],
      subject: 'test',
      text: 'test',
    } as SendEmailRequest);

    expect(mailerTransport.sendMail).toBeCalledTimes(1);
  });

  it('Should call the mailer to send an email ~ Sending html parameter', async () => {
    const mailerTransport = {} as Mail;
    mailerTransport.sendMail = jest.fn();
    const mailer = new Mailer(mailerTransport);

    await mailer.sendEmail({
      async: true,
      sender_name: 'Juan',
      from: `juan@mail.com`,
      sender: 'mail@mail.com',
      to: ['mail@mail.com'],
      cc: ['mail@mail.com'],
      bcc: ['mail@mail.com'],
      subject: 'test',
      text: 'test',
      html: 'some-test-html',
    } as SendEmailRequest);

    expect(mailerTransport.sendMail).toBeCalledTimes(1);
  });
});
