import ElasticSearchClient from './../../src/services/elasticsearch.service';
import { Client } from '@elastic/elasticsearch';
import { mock } from 'jest-mock-extended';
describe('Elasticsearch service', () => {
  it('Should create a new document', async () => {
    const esClient = {} as Client;
    esClient.create = jest.fn();
    const client = new ElasticSearchClient(esClient);
    await client.createDocument('test', { test: true });

    expect(esClient.create).toBeCalledTimes(1);
    expect(esClient.create).toBeCalledWith({
      id: expect.any(String),
      index: 'test',
      refresh: false,
      body: { test: true },
    });
  });

  it('Should test indexExists function ~ Getting false as a response', async () => {
    const esClient = {} as Client;
    esClient.create = jest.fn();
    esClient.indices = mock<Client['indices']>();
    esClient.indices.exists = jest.fn().mockImplementation(async () => {
      return 'test';
    });
    const client = new ElasticSearchClient(esClient);
    await client.indexExists('test').then((data: any) => {
      expect(data).toBe(false);
    });
  });

  it('Should test indexExists function ~ Getting true as a response', async () => {
    const esClient = {} as Client;
    esClient.create = jest.fn();
    esClient.indices = mock<Client['indices']>();
    esClient.indices.exists = jest.fn().mockImplementation(async () => {
      return {
        statusCode: 200,
      };
    });
    const client = new ElasticSearchClient(esClient);
    await client.indexExists('test').then((data: any) => {
      expect(data).toBe(true);
    });
  });

  it('Should test indexExists function ~ Getting an error as a response', async () => {
    const esClient = {} as Client;
    esClient.create = jest.fn();
    esClient.indices = mock<Client['indices']>();
    esClient.indices.exists = jest.fn().mockImplementation(async () => {
      throw new Error();
    });
    const client = new ElasticSearchClient(esClient);
    await client.indexExists('test').catch((error: any) => {
      expect(error).toBeInstanceOf(Error);
    });
  });
});
