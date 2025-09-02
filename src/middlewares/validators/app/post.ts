import { App } from './../../../models/app.interface';
import { Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';

export const validations = [
  // app_name
  body('app_name').exists().withMessage("Missing field 'app_name'"),
  body('app_name').if(body('app_name').exists()).isString().notEmpty().withMessage("Invalid field 'app_name'"),

  // app_group
  body('app_group').exists().withMessage("Missing field 'app_group'"),
  body('app_group').if(body('app_group').exists()).isString().notEmpty().withMessage("Invalid field 'app_group'"),
];

export const sanitations = [
  (req: Request, res: Response, next: NextFunction) => {
    const app = {
      app_name: req.body.app_name,
      app_group: req.body.app_group,
      notification_specs: req.body.notification_specs ? req.body.notification_specs : []
    } as App;
    req.body = app;
    next();
  },
];
