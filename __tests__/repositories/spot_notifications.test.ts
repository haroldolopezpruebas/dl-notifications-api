import { CosmosClient, ItemResponse } from '@azure/cosmos';
import { mock } from 'jest-mock-extended';
import { Spot_Notificacion } from '../../src/models/spot_notification.interface';

jest.mock('../../src/utils/readfile', () => {
  return jest.fn().mockImplementation(() => {
    return {
      read_file: jest.fn(() => 'some-value-read'),
    };
  });
});

import Spot_Repository from '../../src/repositories/spot_notifications';

describe('Spot Repository Testing', () => {
  it('Should test createNotification function ~ With valid response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              create: jest.fn().mockImplementation(() => {
                return new Promise<ItemResponse<Spot_Notificacion>>((resolve, reject) => {
                  resolve({
                    resource: {} as Spot_Notificacion,
                  } as ItemResponse<Spot_Notificacion>);
                });
              }),
            },
          };
        }),
      };
    });
    const mockNoti = mock<Spot_Notificacion>();
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.createNotification(mockNoti).then((data: any) => {
      expect(data).toStrictEqual({});
    });
  });

  it('Should test createNotification function ~ With an error response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              create: jest.fn().mockImplementation(async () => {
                throw new Error();
              }),
            },
          };
        }),
      };
    });
    const mockNoti = mock<Spot_Notificacion>();
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.createNotification(mockNoti).catch((error: any) => {
      expect(error).toBeInstanceOf(Error);
    });
  });

  it('Should test updateNotification function ~ With valid response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            item: jest.fn().mockImplementation(() => {
              return {
                replace: jest.fn().mockImplementation(() => {
                  return new Promise<ItemResponse<Spot_Notificacion>>((resolve, reject) => {
                    resolve({
                      resource: {} as Spot_Notificacion,
                    } as ItemResponse<Spot_Notificacion>);
                  });
                }),
              };
            }),
          };
        }),
      };
    });
    const mockNoti = mock<Spot_Notificacion>();
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.updateNotification(mockNoti).then((data: any) => {
      expect(data).toStrictEqual({});
    });
  });

  it('Should test updateNotification function ~ With an error response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            item: jest.fn().mockImplementation(() => {
              return {
                replace: jest.fn().mockImplementation(async () => {
                  throw new Error();
                }),
              };
            }),
          };
        }),
      };
    });
    const mockNoti = mock<Spot_Notificacion>();
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.updateNotification(mockNoti).catch((error: any) => {
      expect(error).toBeInstanceOf(Error);
    });
  });

  it('Should test updateNotification function ~ With an error response when notification id is invalid', async () => {
    const client = {} as CosmosClient;
    const mockNoti = mock<Spot_Notificacion>();
    mockNoti.id = undefined;
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.updateNotification(mockNoti).catch((error: any) => {
      expect(error).toBeInstanceOf(Error);
    });
  });

  it('Should test getNotification function ~ With valid response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            item: jest.fn().mockImplementation(() => {
              return {
                read: jest.fn().mockImplementation(() => {
                  return new Promise<ItemResponse<Spot_Notificacion>>((resolve, reject) => {
                    resolve({
                      resource: {} as Spot_Notificacion,
                    } as ItemResponse<Spot_Notificacion>);
                  });
                }),
              };
            }),
          };
        }),
      };
    });
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.getNotification('test-id').then((data: any) => {
      expect(data).toStrictEqual({});
    });
  });

  it('Should test getNotification function ~ With an error response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            item: jest.fn().mockImplementation(() => {
              return {
                read: jest.fn().mockImplementation(async () => {
                  throw new Error();
                }),
              };
            }),
          };
        }),
      };
    });
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.getNotification('test-id').catch((error: any) => {
      expect(error).toBeInstanceOf(Error);
    });
  });

  it('Should test get_notification_by_user function ~ With valid response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              query: jest.fn().mockImplementation(() => {
                return {
                  fetchAll: jest.fn().mockImplementation(() => {
                    return Promise.resolve({ resources: [] });
                  }),
                };
              }),
            },
          };
        }),
      };
    });
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.get_notification_by_user('test-user').then((data: any) => {
      expect(data).toStrictEqual([]);
    });
  });

  it('Should test get_notification_by_user function ~ With an error response', async () => {
    const client = {} as CosmosClient;
    client.database = jest.fn().mockImplementation(() => {
      return {
        container: jest.fn().mockImplementation(() => {
          return {
            items: {
              query: jest.fn().mockImplementation(() => {
                return {
                  fetchAll: jest.fn().mockImplementation(async () => {
                    throw new Error();
                  }),
                };
              }),
            },
          };
        }),
      };
    });
    const itemRepo: Spot_Repository = new Spot_Repository(client, 'test-database', 'test-collection');
    await itemRepo.get_notification_by_user('test-user').catch((error: any) => {
      expect(error).toBeInstanceOf(Error);
    });
  });
});
