import { Sequelize } from 'sequelize/types';
import DB_Connection_Sequelize from './db_connection';

// Models
import { Data_Entries_Static, Data_Entries_Factory } from './dataEntries/dataEntries';
import { Historic_Loads_Static, Historic_Loads_Factory } from './historicLoads/historicLoads';
import { Responsables_Factory, Responsables_Static } from './responsables/responsables';

export interface DB {
  sequelize: Sequelize;
  Data_entry: Data_Entries_Static;
  Historic_load: Historic_Loads_Static;
  Responsables: Responsables_Static;
}

const db_connection = new DB_Connection_Sequelize();
const sequelize = db_connection.db_conn_config();

const Data_entry = Data_Entries_Factory(sequelize);
const Responsables = Responsables_Factory(sequelize);
const Historic_load = Historic_Loads_Factory(sequelize);

//Data Entry
Data_entry.hasMany(Historic_load, { foreignKey: 'data_entry_id' });
Data_entry.hasMany(Responsables, { foreignKey: 'data_entry_id' });

//Historic_load
Historic_load.belongsTo(Data_entry, { foreignKey: 'data_entry_id' });
Responsables.belongsTo(Data_entry, { foreignKey: 'data_entry_id' });

const db: DB = {
  sequelize,
  Data_entry,
  Historic_load,
  Responsables,
};

export default db;
