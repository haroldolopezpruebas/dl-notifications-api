import { UnauthenticatedError } from './../error';
import {
  NotificationSpec,
  NotificationTemplate,
  NotificationTemplateType,
  IndexedNotification,
} from './../models/app.interface';
import express, { Request, Response } from 'express';
import AppsRepository from '../repositories/apps.repository';
import { handleError, NotFoundError } from '../error';
import { validations, sanitations } from '../middlewares/validators/notification_specs/put';
import validator from '../middlewares/validators/validator';
import apiKeyHandler from '../middlewares/auth/api_key';
import ElasticSearchClient from '../services/elasticsearch.service';

const router = express.Router();
export const elasticSearchClient: ElasticSearchClient = new ElasticSearchClient();

export const repository: AppsRepository = new AppsRepository();
router.put('/', apiKeyHandler, validations, validator, sanitations, async (req: Request, res: Response) => {
  try {
    
    const customReq = req as any;
    const appCd = customReq.appCd ? customReq.appCd.toString() : '';

    const notificationSpec = req.body as NotificationSpec;

    const app = await repository.getApp(appCd);

    if (app == undefined) {
      throw new UnauthenticatedError('Invalid API key');
    }

    const validations = Promise.all(
      notificationSpec.notification_templates.map((template) => validateNotificationTemplate(template))
    );

    await validations;

    const newSpecs = app.notification_specs.filter((spec) => spec.name != notificationSpec.name);

    newSpecs.push(notificationSpec);
    app.notification_specs = newSpecs;

    await repository.updateApp(app);

    res.status(201).json({
      success: true,
      notification_spec: notificationSpec.name,
    });

    return;
  } catch (err) {
    handleError(err, req, res);
  }
});

const validateNotificationTemplate = async (notificationTemplate: NotificationTemplate): Promise<boolean> => {
  switch (notificationTemplate.type) {
    case NotificationTemplateType.INDEXED:
      const indexedNotification = notificationTemplate as IndexedNotification;
      const indexExists = await elasticSearchClient.indexExists(indexedNotification.index_name);
      if (!indexExists) {
        throw new NotFoundError(`The index '${indexedNotification.index_name}' does not exist`);
      }
      return true;
    default:
      break;
  }
  return true;
};

export default router;
