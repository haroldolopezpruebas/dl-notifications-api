import express, { Request, Response } from 'express';
import { auth_iam } from 'wm-node-auth-dependency';
import validator from '../../middlewares/validators/validator';
import { handleError, ApiError } from '../../error';
import db from '../../repositories/sequelize';
import moment from 'moment';
import AppsRepository from '../../repositories/apps.repository';
//utils
import { v4 as uuid } from 'uuid';
import generate_query from '../../utils/generate_query';
//.d
import { IData_Entries_Attributes } from '../../repositories/sequelize/dataEntries/dataEntries';

const router = express.Router();

const { Data_entry, Historic_load } = db;
export const repository: AppsRepository = new AppsRepository();

router.get('/', auth_iam, async (req: Request, res: Response) => {
  try {
    const response = await generate_query(req, res, Data_entry, {
      include: [{ model: Historic_load }],
    });
    return response;
  } catch (err) {      
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.get('/:id', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    const resp = await Data_entry.findOne({
      where: { id: req.params.id },
      include: [{ model: Historic_load }],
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
    const dataEntry = req.body as IData_Entries_Attributes;

    const valid = await Data_entry.findOne({
      where: {
        entry_table_name: dataEntry.entry_table_name,
        entry_schema_name: dataEntry.entry_schema_name,
      },
    });

    if (valid !== null) {
      const custom = new ApiError(409, `Already exists record`);
      return handleError(custom, req, res);
    }

    const dataEntryId = uuid();
    const now = moment().toISOString();

    dataEntry.id = dataEntryId;
    dataEntry.created_at = now;
    dataEntry.updated_at = now;
    dataEntry.created_by = req.user_id!;
    dataEntry.updated_by = req.user_id!;

    const newDataEntry: any = await Data_entry.create(dataEntry);

    return res.status(201).json({
      data: newDataEntry,
      message: 'Created',
    });
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.patch('/:id', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    let resp: any = await Data_entry.findOne({ where: { id: req.params.id } });
    if (resp === null) {
      const custom = new ApiError(404, `Data Entry with the ID ${req.params.id} doesn't exist`);
      return handleError(custom, req, res);
    }
    
    const respUpdate: any = await Data_entry.update(req.body, {
      where: {
        id: req.params.id,
      },
      individualHooks: true,
      limit: 1,
    });

    const data = respUpdate[1] ? respUpdate[1][0] : null;
    return res.status(200).json({
      message: 'Updated',
      data
    });
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

router.delete('/:id', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    let resp = await Data_entry.findOne({ where: { id: req.params.id } });
    if (resp === null) {
      const custom = new ApiError(404, `Data Entry with the ID ${req.params.id} doesn't exist`);
      handleError(custom, req, res);
      return;
    }
    await resp.destroy();
    return res.status(204).json();
  } catch (err) {
    const custom = new ApiError(500, 'Server Error');
    return handleError(custom, req, res);
  }
});

export default router;
