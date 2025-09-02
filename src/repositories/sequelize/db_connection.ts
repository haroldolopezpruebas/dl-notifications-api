import ReadFileUtil from '../../utils/readfile';
import config from 'config';
import { loginWithUsernamePassword } from 'ms-rest-azure';
import { DataTypes, Sequelize } from 'sequelize';
import { TokenSingleton } from './token_singleton';
import { getDateInSeconds } from '../../utils/date_util';

export const ReadUtil: ReadFileUtil = new ReadFileUtil();
const { read_file } = ReadUtil;

DataTypes.DATE.prototype._stringify = function _stringify(date: any, options: any) {
  return this._applyTimezone(date, options).format('YYYY-MM-DD HH:mm:ss.SSS');
};

export default class DB_Connection_Sequelize {
  
  private db_config: any;
  
  constructor() {
    this.db_config = config.get('database_azure');
  }

  public db_conn_config = () => {
    
    const conn_db: string = this.db_config.db;
    const conn_host: string = this.db_config.host;
    const conn_user: string = read_file(this.db_config.user);
    const conn_code: string = read_file(this.db_config.code);
    const sequelizeConfig: string = `
    {
      "host": "${conn_host}",
      "sync": { "force": false, "alter": false },
      "dialect": "mssql",
      "port": 1433,
      "dialectOptions": {
        "authentication": {
          "options": {
            "token": ""
          },
          "type": "azure-active-directory-access-token"
        },
        "server": "${conn_host}",
        "options": {
          "requestTimeout": 200000,
          "database": "${conn_db}"
        }
      },
      "pool": {
        "max": 500,
        "min": 50,
        "acquire": 20000,
        "idle": 10000
      }
    }
    `;
    
    const sequelize: any = new Sequelize(conn_db, conn_user, conn_code, JSON.parse(sequelizeConfig));
    sequelize.beforeConnect(async (config: any) => {
      const tokenSingleton = TokenSingleton.getInstance();
      const expirationTime = tokenSingleton.getExpirationTime();
      if (expirationTime === null || expirationTime <= getDateInSeconds())
        config.dialectOptions.authentication.options.token = await this.getToken(conn_user, conn_code);
      else config.dialectOptions.authentication.options.token = tokenSingleton.getToken();
    });
    return sequelize;
  };

  private getToken = async (username: string, code: string) => {
    const credential = await loginWithUsernamePassword(username, code, {
      domain: '3cbcc3d3-094d-4006-9849-0d11d61f484d',
      tokenAudience: 'https://database.windows.net/',
    });
    const info: any = await new Promise((resolve, reject) => {
      credential.getToken((err, results) => {
        if (err) return reject(err);
        return resolve({ token: results.accessToken, expireTime: results.expiresIn });
      });
    });
    return info.token;
  };

  private getSequelizeOptions = () => {

  }
}