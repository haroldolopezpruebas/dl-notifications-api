import { BuildOptions, DataTypes, Model, Sequelize } from 'sequelize';
import config from 'config';

export interface IResponsables_Attributes {
  id: string;
  data_entry_id: string;
  responsable_name: string;
  responsable_mail: string;
  created_at: string;
  created_by: string;
  updated_at: string;
  updated_by: string;
  deleted_at: string;
}

export interface IResponsables_Model extends Model<IResponsables_Attributes>, IResponsables_Attributes {}

export class Responsables extends Model<IResponsables_Model, IResponsables_Attributes> {}

export type Responsables_Static = typeof Model & {
  new (values?: object, options?: BuildOptions): IResponsables_Model;
};

export function Responsables_Factory(sequelize: Sequelize): Responsables_Static {
  return <Responsables_Static>sequelize
    .define(
      'inbound_alerts_load_responsables',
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
        responsable_name: {
          type: DataTypes.STRING,
        },
        responsable_mail: {
          type: DataTypes.STRING,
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
