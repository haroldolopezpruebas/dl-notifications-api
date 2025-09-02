import { App } from './../../src/models/app.interface';
import { CosmosClient, Database, Container, Items, RequestOptions, ItemResponse, Item } from '@azure/cosmos';

import AppsRepository from './../../src/repositories/apps.repository';

import { read_file } from '../../src/utils/__mocks__/readfile';
jest.mock('../../src/utils/readfile');

describe('Apps repository', () => {
  beforeEach(() => {
    read_file.mockClear();
  });

  it('Should create an instance of AppRepository', async () => {
    const app = new AppsRepository();
    expect(app).toBeInstanceOf(AppsRepository);
  });

  it('Should create an app', async () => {
    const client = {} as CosmosClient;
    const repository = new AppsRepository(client, 'database', 'collection');
    const hasCalled = jest.fn();

    client.database = (id: string): Database => {
      return {
        container: (id: string): Container => {
          return {
            items: {
              create: (doc: any, options: RequestOptions) => {
                return new Promise<ItemResponse<App>>((resolve, reject) => {
                  hasCalled();
                  resolve({
                    resource: {} as App,
                  } as ItemResponse<App>);
                });
              },
            } as Items,
          } as Container;
        },
      } as Database;
    };

    const result = await repository.createApp({
      app_name: 'test app',
      app_group: 'test group',
    } as App);

    expect(hasCalled).toBeCalledTimes(1);
    expect(result).toStrictEqual({} as App);
  });

  it('Should create an app and fail', async () => {
    const client = {} as CosmosClient;
    const repository = new AppsRepository(client, 'database', 'collection');
    const hasCalled = jest.fn();

    client.database = (id: string): Database => {
      return {
        container: (id: string): Container => {
          return {
            items: {
              create: (doc: any, options: RequestOptions) => {
                return new Promise<ItemResponse<App>>((resolve, reject) => {
                  hasCalled();
                  reject('a');
                });
              },
            } as Items,
          } as Container;
        },
      } as Database;
    };

    await expect(
      repository.createApp({
        app_name: 'test app',
        app_group: 'test group',
      } as App)
    ).rejects.toEqual('a');

    expect(hasCalled).toBeCalledTimes(1);
  });

  it('Should update an app', async () => {
    const client = {} as CosmosClient;
    const repository = new AppsRepository(client, 'database', 'collection');
    const hasCalled = jest.fn();

    client.database = (id: string): Database => {
      return {
        container: (id: string): Container => {
          return (<Container>(<unknown>{
            item: (id: String, partitionKeyValue?: any): Item => {
              return {
                replace: (doc: any, options?: RequestOptions) => {
                  return new Promise<ItemResponse<App>>((resolve, reject) => {
                    hasCalled();
                    resolve({
                      resource: {} as App,
                    } as ItemResponse<App>);
                  });
                },
              } as Item;
            },
          })) as Container;
        },
      } as Database;
    };

    const result = await repository.updateApp({
      id: '1',
      app_name: 'test app',
      app_group: 'test group',
    } as App);

    expect(hasCalled).toBeCalledTimes(1);
    expect(result).toStrictEqual({} as App);
  });

  it('Should update an app and fail', async () => {
    const client = {} as CosmosClient;
    const repository = new AppsRepository(client, 'database', 'collection');
    const hasCalled = jest.fn();

    client.database = (id: string): Database => {
      return {
        container: (id: string): Container => {
          return (<Container>(<unknown>{
            item: (id: String, partitionKeyValue?: any): Item => {
              return {
                replace: (doc: any, options?: RequestOptions) => {
                  return new Promise<ItemResponse<App>>((resolve, reject) => {
                    hasCalled();
                    reject('a');
                  });
                },
              } as Item;
            },
          })) as Container;
        },
      } as Database;
    };

    await expect(
      repository.updateApp({
        id: '1',
        app_name: 'test app',
        app_group: 'test group',
      } as App)
    ).rejects.toEqual('a');

    expect(hasCalled).toBeCalledTimes(1);
  });

  it('Should get an app', async () => {
    const client = {} as CosmosClient;
    const repository = new AppsRepository(client, 'database', 'collection');
    const hasCalled = jest.fn();

    client.database = (id: string): Database => {
      return {
        container: (id: string): Container => {
          return (<Container>(<unknown>{
            item: (id: String, partitionKeyValue?: any): Item => {
              return {
                read: () => {
                  return new Promise<ItemResponse<App>>((resolve, reject) => {
                    hasCalled();
                    resolve({
                      resource: {} as App,
                    } as ItemResponse<App>);
                  });
                },
              } as Item;
            },
          })) as Container;
        },
      } as Database;
    };

    const result = await repository.getApp('1');

    expect(hasCalled).toBeCalledTimes(1);
    expect(result).toStrictEqual({} as App);
  });

  it('Should get an app and fail', async () => {
    const client = {} as CosmosClient;
    const repository = new AppsRepository(client, 'database', 'collection');
    const hasCalled = jest.fn();

    client.database = (id: string): Database => {
      return {
        container: (id: string): Container => {
          return (<Container>(<unknown>{
            item: (id: String, partitionKeyValue?: any): Item => {
              return {
                read: () => {
                  return new Promise<ItemResponse<App>>((resolve, reject) => {
                    hasCalled();
                    reject('a');
                  });
                },
              } as Item;
            },
          })) as Container;
        },
      } as Database;
    };

    await expect(repository.getApp('1')).rejects.toEqual('a');
    expect(hasCalled).toBeCalledTimes(1);
  });
});
