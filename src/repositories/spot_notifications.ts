import { Spot_Notificacion } from './../models/spot_notification.interface';
import { CosmosClient, CosmosClientOptions, RequestOptions, SqlParameter, SqlQuerySpec } from '@azure/cosmos';
import config from 'config';
import ReadFileUtil from '../utils/readfile';

export const ReadUtil: ReadFileUtil = new ReadFileUtil();
const { read_file } = ReadUtil;

export default class Spot_Repository {
  client: CosmosClient;
  database: string;
  collection: string;

  constructor(
    client: CosmosClient = new CosmosClient({
      endpoint: config.get('apps_repository.endpoint'),
      key: read_file(config.get('apps_repository.key')),
    } as CosmosClientOptions),
    database: string = config.get('apps_repository.database'),
    collection: string = config.get('apps_repository.collection_notification')
  ) {
    this.client = client;
    this.database = database;
    this.collection = collection;
  }

  createNotification = async (notification: Spot_Notificacion): Promise<Spot_Notificacion> => {
    const requestOptions = {
      disableAutomaticIdGeneration: true,
    } as RequestOptions;
    return this.client
      .database(this.database)
      .container(this.collection)
      .items.create(notification, requestOptions)
      .then((item) => item.resource as Spot_Notificacion)
      .catch((err) => {
        throw err;
      });
  };

  updateNotification = async (notification: Spot_Notificacion): Promise<Spot_Notificacion> => {
    if (notification.id) {
      return this.client
        .database(this.database)
        .container(this.collection)
        .item(notification.id)
        .replace(notification)
        .then((item) => item.resource as Spot_Notificacion)
        .catch((err) => {
          throw err;
        });
    } else {
      throw new Error('Invalid id notification');
    }
  };
  getNotification = async (id: string): Promise<Spot_Notificacion> => {
    return this.client
      .database(this.database)
      .container(this.collection)
      .item(id)
      .read()
      .then((item) => item.resource as Spot_Notificacion)
      .catch((err) => {
        throw err;
      });
  };
  get_notification_by_user = async (user: string): Promise<Spot_Notificacion[]> => {
    const parameters: SqlParameter[] = [
      {
        name: '@user',
        value: user,
      },
    ];
    const qs: SqlQuerySpec = {
      query: 'SELECT * FROM C WHERE ARRAY_CONTAINS(C.walmart_users, @user ) ORDER BY C.creation_date desc',
      parameters,
    };
    return this.client
      .database(this.database)
      .container(this.collection)
      .items.query(qs)
      .fetchAll()
      .then((values) => values.resources as Spot_Notificacion[])
      .catch((err) => {
        throw err;
      });
  };
}
