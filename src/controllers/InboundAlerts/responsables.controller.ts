import express, { Request, Response } from 'express';
import { auth_iam } from 'wm-node-auth-dependency';
import validator from '../../middlewares/validators/validator';
import { handleError, ApiError } from '../../error';
import { v4 as uuid } from 'uuid';

import generate_query from '../../utils/generate_query';
import db from '../../repositories/sequelize';
import moment from 'moment';
import AppsRepository from '../../repositories/apps.repository';
import { IResponsables_Attributes } from '../../repositories/sequelize/responsables/responsables';

const router = express.Router();

const { Responsables, Data_entry } = db;
export const repository: AppsRepository = new AppsRepository();

router.get('/', auth_iam, async (req: Request, res: Response) => {
  try {
    const response = await generate_query(req, res, Responsables, {});
    return response;
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.get('/:id', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    const resp = await Responsables.findOne({
      where: { id: req.params.id },
    });

    if (resp !== null) {
      return res.status(200).json({
        data: resp,
      });
    } else {
      const custom = new ApiError(404, `Data entry with the ID ${req.params.id} doesn't exist`);
      return handleError(custom, req, res);
    }
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.post('/', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    const responsable = req.body as IResponsables_Attributes;

    const valid = await Responsables.findOne({
      where: {
        data_entry_id: responsable.data_entry_id,
        responsable_mail: responsable.responsable_mail,
      },
    });

    if (valid !== null) {
      const custom = new ApiError(409, `Already exists record`);
      return handleError(custom, req, res);
    }

    const now = moment().toISOString();

    responsable.id = uuid();
    responsable.created_at = now;
    responsable.updated_at = now;
    responsable.created_by = req.user_id!;
    responsable.updated_by = req.user_id!;

    const newResponsable: any = await Responsables.create(responsable);

    return res.status(201).json({
      data: newResponsable,
      message: 'Created',
    });
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.post('/bulk', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    const responsables: IResponsables_Attributes[] = req.body.responsables;
    let promises: Array<Promise<any>> = []
    if (responsables && responsables.length > 0) {
      responsables.forEach(async (responsable) => {
        promises.push(new Promise(async (resolve, reject) => {
          const validExistsDataEntry = await Data_entry.findOne({
            where: {
              id: responsable.data_entry_id,
            },
          });
  
          if (validExistsDataEntry === null) {
            reject('Error');
          }
          const valid = await Responsables.findOne({
            where: {
              data_entry_id: responsable.data_entry_id,
              responsable_name: responsable.responsable_name,
              responsable_mail: responsable.responsable_mail,
            },
          });
  
          if (valid !== null) {
            reject('Error');
          }
  
          const now = moment().toISOString();
  
          responsable.id = uuid();
          responsable.created_at = now;
          responsable.updated_at = now;
          responsable.created_by = req.user_id!;
          responsable.updated_by = req.user_id!;
  
          const newResponsable: any = await Responsables.create(responsable);
  
          if (!newResponsable) {
            reject('Error');
          }
          resolve("OK");
        }))
      });
    }
    Promise.all(promises)
    .then(result => {
      return res.status(201).json({
        message: 'Created'
      });   
    }).catch(e => {
      const custom = new ApiError(500, 'Server Error');
      return handleError(custom, req, res);
    });
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.patch('/:id', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    let resp: any = await Responsables.findOne({ where: { id: req.params.id } });
    if (resp === null) {
      const custom = new ApiError(404, `Responsable with the ID ${req.params.id} does not exist`);
      return handleError(custom, req, res);
    }
    const respUpdate: any = await Responsables.update(req.body, {
      where: {
        id: req.params.id,
      },
      individualHooks: true,
      limit: 1,
    });
    const data = respUpdate[1] ? respUpdate[1][0] : null;
    return res.status(200).json({
      message: 'Updated',
      data,
    });
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.delete('/:id', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    let resp = await Responsables.findOne({ where: { id: req.params.id } });
    if (resp === null) {
      const custom = new ApiError(404, `Resource with the ID some-id doesn't exist`);
      return handleError(custom, req, res);
    }
    await resp.destroy();
    return res.status(204).json();
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

export default router;
