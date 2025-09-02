import { validations, sanitations } from './../middlewares/validators/app/post';
import express, { Request, Response } from 'express';
import validator from '../middlewares/validators/validator';
import { ApiError, handleError } from '../error';
import moment from 'moment';
import { App } from '../models/app.interface';
import { v4 as uuid } from 'uuid';

import { auth_iam } from 'wm-node-auth-dependency';
import { IResponseBody } from '../models/response';
import AppsRepository from '../repositories/apps.repository';

const router = express.Router();
export const repository: AppsRepository = new AppsRepository();

router.post('/', auth_iam, validations, validator, sanitations, async (req: Request, res: Response) => {
  try {
    const app = req.body as App;

    const id = uuid();
    app.id = id;

    if (!app.notification_specs) {
      app.notification_specs = [];
    } else {
      app.notification_specs.forEach((spec) => {
        if (!spec.id) {
          spec.id = uuid();
        }
        spec.notification_templates.forEach((template) => {
          if (!template.id) {
            template.id = uuid();
          }
        });
      });
    }

    const now = moment().toISOString();
    app.created_at = now;
    app.updated_at = now;
    app.created_by = req.user_id!;
    app.updated_by = req.user_id!;

    const response = await repository.createApp(app);
    if (response) {
      return res.status(201).json({
        success: true,
        api_key: response.id,
      });
    } else {
      return handleError(new ApiError(500, 'Server Error'), req, res);
    }
  } catch (err) {
    return handleError(new ApiError(500, 'Server Error'), req, res);
  }
});

router.get('/:id', auth_iam, async (req: Request, res: Response) => {
  try {
    const id = req.params.id.toString();
    const resp = await repository.getApp(id);
    return res.status(200).json({
      success: true,
      app: resp,
    });
  } catch (err) {
    handleError(err ? (err as Error) : new ApiError(500, 'Server Error'), req, res);
  }
});

router.delete('/:id', auth_iam, async (req: Request, res: Response) => {
  try {
    const id = req.params.id.toString();
    const resp = await repository.deleteAppById({ id });
    if (resp) {
      res.status(200).json({
        success: true,
        app: resp,
      });
    } else {
      return handleError(new ApiError(500, 'Server Error'), req, res);
    }
  } catch (err) {
    handleError(err ? (err as Error) : new ApiError(500, 'Server Error'), req, res);
  }
});

router.patch('/:id', auth_iam, async (req: Request, res: Response) => {
  try {
    const id = req.params.id.toString();
    const app: App = await repository.getApp(id);
    if (app !== undefined) {
      app.app_name = req.body.app_name;
      app.app_group = req.body.app_group;
      app.notification_specs = req.body.notification_specs ? req.body.notification_specs : [];
      app.updated_by = req.user_id ? req.user_id : 'no user_id';
    }
    app.notification_specs.forEach((spec) => {
      if (!spec.id) {
        spec.id = uuid();
      }
      spec.notification_templates.forEach((template) => {
        if (!template.id) {
          template.id = uuid();
        }
      });
    });
    const resp = await repository.updateApp(app);
    if (resp) {
      res.status(200).json({
        success: true,
        app: resp,
      });
    } else {
      return handleError(new ApiError(500, 'Server Error'), req, res);
    }
  } catch (err) {
    console.log("🚀 ~ file: apps.controller.ts:118 ~ router.patch ~ err:", err);
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.get('/', auth_iam, async (req: Request, res: Response) => {
  try {
    let page_size = 20;
    let continuation_token = '';
    let filters: any;
    let columns: any = '*';
    let order: any;
    let distint: any = false;
    if (Object.keys(req.query).length > 0) {
      if (req.query.page_size) {
        page_size = parseInt(req.query.page_size.toString());
      }
    }

    if (req.headers['x-continuation-token']) {
      try {
        let buff = Buffer.from(req.headers['x-continuation-token'].toString(), 'base64');
        let text = buff.toString('ascii');
        continuation_token = text;
      } catch (err) {
        const custom = new ApiError(400, 'The continuation token specified in the request is malformed');
        handleError(custom, req, res);
        return;
      }
    }
    if (req.headers['filters']) {
      filters = req.headers['filters'].toString();
    }
    if (req.headers['columns']) {
      columns = req.headers['columns'];
    }
    if (req.headers['order']) {
      order = req.headers['order'];
    }
    if (req.headers['distinct']) {
      if (req.headers['distinct'].toString() === 'true') {
        distint = true;
      }
    }
    const result: IResponseBody = {
      continuation_token,
      count: 0,
      data: [],
      page_size,
    };

    const resp = await repository.getAppsWithFilters(
      page_size > 0 ? page_size : 20,
      continuation_token.length > 0 ? continuation_token : '',
      distint,
      columns,
      filters,
      order
    );
    if (resp.__proto__.name === 'Error' || resp.__proto__.name === 'TypeError') {
      let ms = resp.code ? resp.message : 'Continuation Token ' + resp.message.split(continuation_token)[1];
      const custom = new ApiError(resp.code ? resp.code : 400, ms);
      return handleError(custom, req, res);
    }

    if (resp.resources.length > 0) {
      let new_continuation_token = '';
      let count = !distint ? resp.headers['x-ms-max-item-count'] : resp.resources.length;
      result.data = resp.resources;
      result.data = result.data?.sort((a, b) => (a.id < b.id ? -1 : 1));
      result.count = count;
      if (resp.headers['x-ms-continuation']) {
        const buff = Buffer.from(resp.headers['x-ms-continuation']);
        new_continuation_token = buff.toString('base64');
      }
      result.continuation_token = new_continuation_token;
      result.page_size =
        page_size > 0 ? (!distint ? page_size : resp.resources.length) : !distint ? 20 : resp.resources.length;
    }
    res.status(200).json(result);
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

export default router;