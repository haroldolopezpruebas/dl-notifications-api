import { App } from './../models/app.interface';
import { CosmosClient, CosmosClientOptions, RequestOptions } from '@azure/cosmos';
import {
  generate_select,
  generate_select_odata,
  generate_select_distinct,
  generate_select_count,
} from 'wm-node-cosmos-query-dependency';
import { toList, toTree, toSort } from 'wm-common-node-dependecy';
import config from 'config';
import ReadFileUtil from '../utils/readfile';

export const ReadUtil: ReadFileUtil = new ReadFileUtil();
const { read_file } = ReadUtil;

export default class AppsRepository {
  client: CosmosClient;
  database: string;
  collection: string;

  constructor(
    client: CosmosClient = new CosmosClient({
      endpoint: config.get('apps_repository.endpoint'),
      key: read_file(config.get('apps_repository.key')),
    } as CosmosClientOptions),
    database: string = config.get('apps_repository.database'),
    collection: string = config.get('apps_repository.collection')
  ) {
    this.client = client;
    this.database = database;
    this.collection = collection;
  }

  async createApp(app: App): Promise<App> {
    const requestOptions = {
      disableAutomaticIdGeneration: true,
    } as RequestOptions;

    return this.client
      .database(this.database)
      .container(this.collection)
      .items.create(app, requestOptions)
      .then((item) => item.resource as App)
      .catch((err) => {
        throw err;
      });
  }

  async updateApp(app: App): Promise<App> {
    return this.client
      .database(this.database)
      .container(this.collection)
      .item(app.id)
      .replace(app)
      .then((item) => item.resource as App)
      .catch((err) => {
        throw err;
      });
  }
  async getApp(id: string): Promise<App> {
    return this.client
      .database(this.database)
      .container(this.collection)
      .item(id)
      .read()
      .then((item) => item.resource as App)
      .catch((err) => {
        throw err;
      });
  }

  async getAppsWithFilters(
    page_size: number = 20,
    continuation_token: any = '',
    distinct: boolean,
    columns: string,
    filters: any = undefined,
    order: any = undefined
  ) {
    try {
      const q_s = await this.query_spec_get_all_odata(distinct, columns, filters, order);
      let response: any = !distinct
        ? await this.client
            .database(this.database)
            .container(this.collection)
            .items.query(q_s, {
              maxItemCount: page_size,
              continuationToken: continuation_token,
              populateQueryMetrics: true,
            })
            .fetchNext()
        : await this.client
            .database(this.database)
            .container(this.collection)
            .items.query(q_s, {
              maxItemCount: page_size,
              continuationToken: continuation_token,
              populateQueryMetrics: true,
            })
            .fetchAll();
      if (!distinct) {
        const qsc = await this.query_spec_get_count_odata(filters);
        let max = await this.client.database(this.database).container(this.collection).items.query(qsc).fetchNext();
        response.headers['x-ms-max-item-count'] = max.resources[0];
      }
      return response;
    } catch (err) {
      throw err;
    }
  }

  async query_spec_get_all() {
    const query = generate_select(this.collection).where({ active: true }).query_spec;
    return query;
  }

  query_spec_get_all_odata = async (
    distinct: boolean,
    columns: string,
    filters: any = undefined,
    order: any = undefined
  ): Promise<any> => {
    var columns_list: string[] = [];
    if (columns !== '') {
      columns_list = toList(columns);
    }

    if (filters !== undefined) {
      filters = toTree(filters);
    }
    if (order !== undefined) {
      order = toSort(order);
    }

    var query: any;
    if (distinct) {
      query = {
        query: generate_select_distinct(this.collection, columns_list, filters),
        parameter: [],
      };
    } else {
      query = generate_select_odata(this.collection, columns_list, filters, order);
    }
    return query;
  };

  query_spec_get_count_odata = async (filters: any = undefined): Promise<any> => {
    if (filters !== undefined) {
      filters = toTree(filters);
    }
    var query = generate_select_count(this.collection, filters);
    return query;
  };

  deleteAppById = async (params: Partial<App>): Promise<App> => {
    if (params.id) {
      return this.client
        .database(this.database)
        .container(this.collection)
        .item(params.id)
        .delete()
        .then((item) => item.resource as App)
        .catch((err) => {
          throw err;
        });
    } else {
      throw new Error('Invalid Id');
    }
  };
}
