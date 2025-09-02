import config from 'config';
import express, { Request, Response } from 'express';
import handlebars from 'handlebars';
import moment from 'moment';
import { v4 as uuid } from 'uuid';
import validator from 'validator';
import { NotFoundError, handleError } from '../error';
import apiKeyHandler from '../middlewares/auth/api_key';
import validatorMiddleware from '../middlewares/validators/validator';
import {
  EmailHtmlNotification, EmailTextNotification, IndexedNotification, NotificationTemplate,
  NotificationTemplateType, SplunkNotification
} from '../models/app.interface';
import { ArgosAuditLog } from '../models/argosAuditLog.interface';
import { SendEmailRequest } from '../models/email.interface';
import { Spot_Notificacion } from '../models/spot_notification.interface';
import AppsRepository from '../repositories/apps.repository';
import Spot_Repository from '../repositories/spot_notifications';
import { postAuditLog } from '../services/argos.service';
import ElasticSearchClient from '../services/elasticsearch.service';
import Mailer from '../services/mailer.service';
import SplunkService from '../services/splunk.service';
import { ApiError, UnauthenticatedError } from './../error';
import { NotificationSpec } from './../models/app.interface';

const router = express.Router();

export const spot_repository: Spot_Repository = new Spot_Repository();

const { createNotification } = spot_repository;

export const repository: AppsRepository = new AppsRepository();
export const mailer = new Mailer();
export const splunkLogService = new SplunkService();
export const elasticSearchClient: ElasticSearchClient = new ElasticSearchClient();

export const senderName = config.get('mailer.sender.name');
export const senderAddress = config.get('mailer.sender.email');

router.post('/:notification_spec', apiKeyHandler, validatorMiddleware, async (req: Request, res: Response) => {
  try {
    let recipients: string[] = [];

    const customReq = req as any;
    const appCd = customReq.appCd ? customReq.appCd.toString() : '';

    let sanitizedBody = JSON.stringify(req.body);
    let body = JSON.parse(sanitizedBody);

    const notiSpec = req.params.notification_spec;
    const notificationType = validator.trim(notiSpec);
    if (notificationType === '') {
      throw new ApiError(400, 'The notification spec param cannot be empty.');
    }

    const app = await repository.getApp(appCd);

    if (app == undefined) {
      throw new UnauthenticatedError('Invalid API key');
    }

    const notificationTemplates = app.notification_specs.filter(
      (spec: NotificationSpec) => spec.name === notificationType
    );

    if (notificationTemplates.length < 1) {
      throw new NotFoundError('Notification spec not found');
    }

    let receivers = req.headers['recipients'] ? req.headers['recipients'] : [];
    if (receivers instanceof Array) {
      recipients = receivers;
    } else {
      const sanitizedRecievers = validator.trim(receivers);
      recipients = sanitizedRecievers.split(',');
    }

    recipients = recipients.map((email) => {
      let sanitizedEmail = validator.trim(email);
      sanitizedEmail = validator.escape(sanitizedEmail);
      return validator.isEmail(sanitizedEmail) ? sanitizedEmail : '';
    });

    if (recipients.includes('')) {
      throw new ApiError(400, 'The recipients contains invalid emails.');
    }

    const notificationTemplate = notificationTemplates[0];

    Promise.all(
      notificationTemplate.notification_templates.map((notificationTemplate) => {
        switch (notificationTemplate.type) {
          case NotificationTemplateType.EMAIL_TEXT:
            return emailTextNotification(notificationTemplate, body, recipients);
          case NotificationTemplateType.EMAIL_HTML:
            return emailHtmlNotification(notificationTemplate, body, recipients);
          case NotificationTemplateType.INDEXED:
            const indexedTemplate = notificationTemplate as IndexedNotification;
            return elasticSearchClient.createDocument(indexedTemplate.index_name, body);
          case NotificationTemplateType.SPLUNK:
            const splunkTemplate = notificationTemplate as SplunkNotification;
            return splunkLogService.createLog(splunkTemplate, body);
          case NotificationTemplateType.SPOT:
            const spotTemplate = notificationTemplate as Spot_Notificacion;
            if (spotTemplate.type_notification == 'spot') {
              spotNotificationSpot(notificationTemplate, body, recipients);
              return true;
            } else if (spotTemplate.type_notification == 'email') {
              return spotNotificationEmail(notificationTemplate, body, recipients);
            } else {
              spotNotificationSpot(notificationTemplate, body, recipients);
              spotNotificationEmail(notificationTemplate, body, recipients);
              return true;
            }
          case NotificationTemplateType.ARGOSAUDIT:
            const wmSecCd = req.headers['wm_sec.auth_token']?.toString();
            if (wmSecCd != undefined) {
              argosNotification(body, validator.trim(wmSecCd));
              return true;
            }
            return false;
          default:
            return false;
        }
      })
    );

    res.status(202).json({
      success: true,
    });

    return;
  } catch (err) {
    console.log("🚀 ~ file: notifications.controller.ts:134 ~ router.post ~ err:", err)
    handleError(err, req, res);
  }
});

const emailTextNotification = (
  notificationTemplate: NotificationTemplate,
  notification: any,
  recipients: string[]
) => {
  const textMailTemplate = notificationTemplate as EmailTextNotification;
  const textTemplate = handlebars.compile(textMailTemplate.text_template);
  const ccRecipientsText = textMailTemplate.cc ? textMailTemplate.cc.concat(recipients) : recipients;
  const textMailRequest = {
    async: true,
    sender_name: senderName,
    from: senderAddress,
    subject: textMailTemplate.subject,
    to: textMailTemplate.to,
    cc: ccRecipientsText,
    bcc: textMailTemplate.bcc,
    text: textTemplate(notification),
  } as SendEmailRequest;
  return mailer.sendEmail(textMailRequest);
};

const emailHtmlNotification = (
  notificationTemplate: NotificationTemplate,
  notification: any,
  recipients: string[]
) => {
  const htmlMailTemplate = notificationTemplate as EmailHtmlNotification;
  const htmlTemplate = handlebars.compile(htmlMailTemplate.html_template);
  const ccRecipientsHtml = htmlMailTemplate.cc ? htmlMailTemplate.cc.concat(recipients) : recipients;
  const mailRequest = {
    async: true,
    sender_name: senderName,
    from: senderAddress,
    subject: htmlMailTemplate.subject,
    to: htmlMailTemplate.to,
    cc: ccRecipientsHtml,
    bcc: htmlMailTemplate.bcc,
    html: htmlTemplate(notification),
  } as SendEmailRequest;
  return mailer.sendEmail(mailRequest);
};

const spotNotificationSpot = (
  notificationTemplate: NotificationTemplate,
  notification: any,
  recipients: string[]
) => {
  const spotTemplate = notificationTemplate as Spot_Notificacion;
  const ccRecipientsSPOT = spotTemplate.walmart_users ? spotTemplate.walmart_users.concat(recipients) : recipients;
  try {
    ccRecipientsSPOT.concat(spotTemplate.walmart_users);
    const htmlTemplate = handlebars.compile(spotTemplate.html_template);
    const notification_spot: Spot_Notificacion = {
      message: htmlTemplate(notification),
      id: uuid(),
      creation_date: moment().toISOString(),
      update_date: moment().toISOString(),
      readed: false,
      type: spotTemplate.type,
      type_notification: spotTemplate.type_notification,
      subject: spotTemplate.subject,
      to: spotTemplate.to,
      walmart_users: ccRecipientsSPOT,
      cc: ccRecipientsSPOT,
      bcc: spotTemplate.bcc,
    };
    createNotification(notification_spot);
  } catch (error) {
    throw error;
  }
};

const spotNotificationEmail = (
  notificationTemplate: NotificationTemplate,
  notification: any,
  recipients: string[]
) => {
  const spotTemplate = notificationTemplate as Spot_Notificacion;
  const ccRecipientsSPOT = spotTemplate.walmart_users ? spotTemplate.walmart_users.concat(recipients) : recipients;
  const htmlTemplate = handlebars.compile(spotTemplate.html_template);
  const mailRequest = {
    async: true,
    sender_name: senderName,
    from: senderAddress,
    subject: spotTemplate.subject,
    to: spotTemplate.to,
    cc: ccRecipientsSPOT,
    bcc: spotTemplate.bcc,
    html: htmlTemplate(notification),
  } as SendEmailRequest;
  return mailer.sendEmail(mailRequest);
};

const argosNotification = (
  notification: any,
  wmSecCd: string
) => {
  const argos_audit_log: ArgosAuditLog = {
    id: uuid(),
    api_base_url: notification.api_base_url,
    api_method: notification.api_method,
    api_endpoint: notification.api_endpoint,
    api_request_body: notification.api_request_body,
    api_request_headers: notification.api_request_headers,
    api_response_status_code: notification.api_response_status_code,
    user_name: notification.user_name,
    user_mail: notification.user_mail,
    user_login_id: notification.user_login_id,
    server_datetime: moment().toISOString(),
    local_datetime: moment().utc(true).toISOString(),
    updated_at: moment().toISOString(),
    created_at: moment().toISOString(),
  }

  postAuditLog(wmSecCd, argos_audit_log);
};

export default router;
