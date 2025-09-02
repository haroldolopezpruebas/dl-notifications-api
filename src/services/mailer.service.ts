import config from 'config';
import Mail from 'nodemailer/lib/mailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';
import nodemailer from 'nodemailer';
import { SendEmailRequest } from '../models/email.interface';
import { mailer } from '../controllers/email.controller';

const MAIL_CONFIG: SMTPTransport.Options = {
  host: config.get('mailer.smtp.host'),
  port: config.get('mailer.smtp.port'),
};

export default class Mailer {
  mailer: Mail;

  constructor(mailer: Mail = nodemailer.createTransport(MAIL_CONFIG)) {
    this.mailer = mailer;
  }

  async sendEmail(mailRequest: SendEmailRequest) {
    const mail: Mail.Options = {
      from: `${mailRequest.sender_name} <${mailRequest.from}>`,
      sender: mailRequest.from,
      to: mailRequest.to,
      cc: mailRequest.cc,
      bcc: mailRequest.bcc,
      subject: mailRequest.subject,
    };

    if ('html' in mailRequest && mailRequest.html !== undefined) {
      mail.html = mailRequest.html;
    } else {
      mail.text = mailRequest.text;
    }

    return this.mailer.sendMail(mail);
  }
}
