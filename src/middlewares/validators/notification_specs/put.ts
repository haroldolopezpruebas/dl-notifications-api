import * as Joi from 'joi';
import { NextFunction, Request, Response } from 'express';
import { body, Meta, validationResult } from 'express-validator';
import { Spot_Notificacion } from '../../../models/spot_notification.interface';
import {
  EmailHtmlNotification,
  EmailTextNotification,
  IndexedNotification,
  NotificationSpec,
  NotificationTemplateType,
  SplunkNotification,
} from './../../../models/app.interface';

export const validations = [
  // name
  body('name').exists().withMessage("Missing field 'name'"),
  body('name').if(body('name').exists()).notEmpty().isString().withMessage("Invalid field 'name'"),

  // name
  body('notification_templates').exists().withMessage("Missing field 'notification_templates'"),
  body('notification_templates')
    .if(body('notification_templates').exists())
    .notEmpty()
    .isArray({ min: 1 })
    .withMessage("Invalid field 'notification_templates'"),

  // type
  body('notification_templates.*.type').exists().withMessage("Missing field 'type'"),
  body('notification_templates.*.type')
    .if(body('notification_templates.*.type').exists())
    .isString()
    .notEmpty()
    .customSanitizer((value) => {
      return String(value).toLowerCase().trim();
    })
    .custom((value) => {
      const validTypes = Object.values(NotificationTemplateType);
      return validTypes.includes(value);
    })
    .withMessage("Invalid field 'type'"),

  body('notification_templates.*')
    .custom((value: any, meta: Meta) => {
      var errors = validationResult(meta.req);

      switch (value.type) {
        case NotificationTemplateType.EMAIL_TEXT:
          const e1 = Joi.object({
            to: Joi.array().exist().items(Joi.string().email()),
            cc: Joi.array().optional().items(Joi.string().email()),
            bcc: Joi.array().optional().items(Joi.string().email()),
            subject: Joi.string().exist(),
            text_template: Joi.string().exist(),
          })
            .unknown()
            .validate(value, {
              abortEarly: false,
            } as Joi.ValidationOptions);

          if (e1.error) {
            throw new Error(e1.error!.message);
          }
          break;
        case NotificationTemplateType.EMAIL_HTML:
          const e2 = Joi.object({
            to: Joi.array().exist().items(Joi.string().email()),
            cc: Joi.array().optional().items(Joi.string().email()),
            bcc: Joi.array().optional().items(Joi.string().email()),
            subject: Joi.string().exist(),
            html_template: Joi.string().exist(),
          })
            .unknown()
            .validate(value, {
              abortEarly: false,
            } as Joi.ValidationOptions);

          if (e2.error) {
            throw new Error(e2.error!.message);
          }
          break;
        case NotificationTemplateType.INDEXED:
          const e = Joi.object({
            index_name: Joi.string().exist(),
          })
            .unknown()
            .validate(value, {
              abortEarly: false,
            } as Joi.ValidationOptions);

          if (e.error) {
            throw new Error(e.error!.message);
          }
          break;
        case NotificationTemplateType.SPLUNK:
          const e3 = Joi.object({
            application_name: Joi.string().exist(),
          })
            .unknown()
            .validate(value, {
              abortEarly: false,
            } as Joi.ValidationOptions);
          if (e3.error) {
            throw new Error(e3.error!.message);
          }
          break;
        default:
          break;
      }
      return true;
    })
    .withMessage("Invalid field 'notification_templates'"),
];

export const sanitations = [
  (req: Request, res: Response, next: NextFunction) => {
    const notificationSpec = {
      name: req.body.name,
      notification_templates: req.body.notification_templates.map((template: any) => {
        switch (template.type) {
          case NotificationTemplateType.EMAIL_TEXT:
            return {
              type: template.type,
              to: template.to,
              cc: template.cc,
              bcc: template.bcc,
              subject: template.subject,
              text_template: template.text_template,
            } as EmailTextNotification;
          case NotificationTemplateType.EMAIL_HTML:
            return {
              type: template.type,
              to: template.to,
              cc: template.cc,
              bcc: template.bcc,
              subject: template.subject,
              html_template: template.html_template,
            } as EmailHtmlNotification;
          case NotificationTemplateType.INDEXED:
            return {
              type: template.type,
              index_name: template.index_name,
            } as IndexedNotification;
          case NotificationTemplateType.SPOT:
            return {
              type: template.type,
              type_notification: template.type_notification,
              subject: template.subject,
              to: template.to,
              walmart_users: template.walmart_users,
              cc: template.cc,
              bcc: template.bcc,
              html_template: template.html_template,
            } as Spot_Notificacion;
          case NotificationTemplateType.SPLUNK:
            return {
              splunk_index: template.splunk_index,
              application_name: template.application_name,
              enviroment: template.enviroment,
              datetime: template.datetime,
              user_id: template.user_id,
              action: template.action,
              endpoint: template.endpoint,
              response_http_status_code: template.response_http_status_code,
              message: template.message,
            } as SplunkNotification;
          default:
            return template;
        }
      }),
    } as NotificationSpec;
    req.body = notificationSpec;
    next();
  },
];
