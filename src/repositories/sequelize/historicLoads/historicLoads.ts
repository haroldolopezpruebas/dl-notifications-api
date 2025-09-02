import { BuildOptions, DataTypes, Model, Sequelize } from 'sequelize';
import config from 'config';

export interface IHistoric_Loads_Attributes {
  id: string;
  data_entry_id: string;
  load_dt: Date;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string;
}

export interface IHistoric_Loads_Model extends Model<IHistoric_Loads_Attributes>, IHistoric_Loads_Attributes {
  dataValues: any;
}

export class Historic_Loads extends Model<IHistoric_Loads_Model, IHistoric_Loads_Attributes> {}

export type Historic_Loads_Static = typeof Model & {
  new (values?: object, options?: BuildOptions): IHistoric_Loads_Model;
};

export function Historic_Loads_Factory(sequelize: Sequelize): Historic_Loads_Static {
  return <Historic_Loads_Static>sequelize
    .define(
      'inbound_alerts_historic_loads',
      {
        id: {
          type: DataTypes.UUIDV4,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        data_entry_id: {
          type: DataTypes.UUIDV4,
          primaryKey: true,
        },
        load_dt: {
          type: DataTypes.DATE,
        },
        updated_by: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        created_by: {
          type: DataTypes.STRING,
          allowNull: false,
        },
      },
      {
        paranoid: true,
        updatedAt: 'updated_at',
        createdAt: 'created_at',
        deletedAt: 'deleted_at',
      }
    )
    .schema(config.util.getEnv('NODE_ENV') === 'prod' ? 'spotcam' : 'spot');
}
