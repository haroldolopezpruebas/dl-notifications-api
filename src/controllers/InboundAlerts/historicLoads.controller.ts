import express, { Request, Response } from 'express';
import { auth_iam } from 'wm-node-auth-dependency';
import validator from '../../middlewares/validators/validator';
import db from '../../repositories/sequelize';

const router = express.Router();

const { Historic_load, Data_entry } = db;

router.post('/', auth_iam, validator, async (req: Request, res: Response) => {
  try {
    const { entry_table_name, entry_schema_name } = req.body;

    const dataEntry = await Data_entry.findOne({
      where: {
        entry_table_name: entry_table_name,
        entry_schema_name: entry_schema_name,
      },
    });

    if (!dataEntry) {
      return res.status(204).json({
        message: 'data entry dont need it',
      });
    }

    const loadDate = new Date()
    const valid = await Historic_load.findOne({
      where: {
        load_dt: loadDate,
        data_entry_id: dataEntry.id,
      },
    });
    if (valid !== null) {
      return res.status(204).json({
        message: 'data entry already loaded',
      });
    }

    const resp: any = await Historic_load.create({
      ...req.body,
      load_dt: loadDate,
      data_entry_id: dataEntry.id,
    });

    return res.status(201).json({
      data: resp,
      message: 'Created',
    });
  } catch (err) {
    return res.status(201).json({
      message: 'Server Error',
    });
  }
});


export default router;
