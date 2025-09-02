import { Request, Response, Router } from 'express';
import validator from '../middlewares/validators/validator';
import { handleError } from '../error';
import { auth_iam } from 'wm-node-auth-dependency';
import Spot_Repository from '../repositories/spot_notifications';
import { v4 as uuid } from 'uuid';
import moment from 'moment';
import { Spot_Notificacion } from '../models/spot_notification.interface';
import { NotificationTemplateType } from '../models/app.interface';

const router = Router();

export const repository: Spot_Repository = new Spot_Repository();
const { createNotification, updateNotification, getNotification, get_notification_by_user } = repository;

router.get('/:user', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    const user = req.params.user.toString();
    const resp = await get_notification_by_user(user);
    res.status(200).json({
      success: true,
      count: resp.length,
      notifications: resp,
    });
  } catch (err) {
    handleError(err, req, res);
  }
});

router.put('/', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    const resp = await updateNotification(req.body);
    res.status(201).json({
      success: true,
      notification: resp,
    });
  } catch (err) {
    handleError(err, req, res);
  }
});

router.post('/', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    let object: Spot_Notificacion = {
      type: NotificationTemplateType.SPOT,
      id: uuid(),
      creation_date: moment().toISOString(),
      update_date: moment().toISOString(),
      type_notification: req.body.type_notification,
      walmart_users: req.body.walmart_users,
      subject: req.body.subject,
      to: req.body.to,
      cc: req.body.cc ? req.body.cc : null,
      bcc: req.body.bcc ? req.body.bcc : null,
      message: req.body.message ? req.body.message : null,
      readed: false,
    };
    const resp = await createNotification(object);
    res.status(201).json({
      success: true,
      notification: resp,
    });
  } catch (err) {
    handleError(err, req, res);
  }
});

export default router;
