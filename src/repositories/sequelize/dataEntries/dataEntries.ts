import { Sequelize, Model, DataTypes, BuildOptions } from 'sequelize';
import config from 'config';

export interface IData_Entries_Attributes {
  id: string;
  entry_schema_name: string;
  entry_table_name: string;
  update_type: string;
  update_day: number;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string;
}

export interface IData_Entries_Model extends Model<IData_Entries_Attributes>, IData_Entries_Attributes {}

export class Data_Entries extends Model<IData_Entries_Model, IData_Entries_Attributes> {}

export type Data_Entries_Static = typeof Model & {
  new (values?: object, options?: BuildOptions): IData_Entries_Model;
};

export function Data_Entries_Factory(sequelize: Sequelize): Data_Entries_Static {
  return <Data_Entries_Static>sequelize
    .define(
      'inbound_alerts_data_entries',
      {
        id: {
          type: DataTypes.UUIDV4,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true,
        },
        entry_schema_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        entry_table_name: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        update_type: {
          type: DataTypes.STRING,
          allowNull: false,
        },
        update_day: {
          type: DataTypes.NUMBER,
          allowNull: false,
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