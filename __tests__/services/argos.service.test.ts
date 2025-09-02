import config from 'config';
import type { FetchMockStatic } from 'fetch-mock';
import fetch from 'node-fetch';
import { getUsersByAppId, postAuditLog } from '../../src/services/argos.service';

jest.mock(
  'node-fetch', 
  () => require('fetch-mock-jest').sandbox(),
);

jest.mock('../../src/utils/readfile', () => {
  return jest.fn().mockImplementation(() => {
    return {
      read_file: jest.fn(() => 'some-value-read'),
    };
  });
});

const fetchMock = (fetch as unknown) as FetchMockStatic;

describe('Argos Service Tests', () => {
  
  const iam_token = 'token';
  const app_id = 'app-id';
  const argos_base_url = 'http://example.com/api/';
  
  beforeEach(() => fetchMock.reset());
  
  it('Should make a GET request with the correct headers and return the response data', async () => {
    const jsonData = [{ id: 1, name: 'User 1' }];
    fetchMock.get(argos_base_url + 'user/by/app', jsonData);
    const mockFn = jest.spyOn(config, 'get').mockReturnValueOnce('some-test-value');
    const mockFn2 = jest.spyOn(config, 'get').mockReturnValueOnce({ base_url: argos_base_url });
    const result = await getUsersByAppId(app_id);
    expect(result).toEqual(jsonData);
    mockFn.mockRestore();
    mockFn2.mockRestore();
  });

  it('should throw an error if there is an exception', async () => {
    const mockFn = jest.spyOn(global, 'encodeURI').mockImplementation(() => { throw new Error('Network error.') });
    await expect(getUsersByAppId(app_id)).rejects.toThrow(new Error('Network error.'));
    mockFn.mockRestore();
  });

  it('Should make a POST request with the correct headers and return the response data', async () => {
    const bodyData = [{ id: 1, name: 'User 1' }];
    const jsonResp = { status: 200, data: bodyData };
    fetchMock.post(argos_base_url + 'auditLogs/', bodyData);
    const mockFn = jest.spyOn(config, 'get').mockReturnValueOnce({ base_url: argos_base_url });
    const result = await postAuditLog(iam_token, bodyData);
    expect(result).toEqual(jsonResp);
    mockFn.mockRestore();
  });

  it('should throw an error if there is an exception in postAuditLog function', async () => {
    const bodyData = [{ id: 1, name: 'User 1' }];
    const mockFn = jest.spyOn(global, 'encodeURI').mockImplementation(() => { throw new Error('Network error.') });
    await expect(postAuditLog(iam_token, bodyData)).rejects.toThrow(new Error('Network error.'));
    mockFn.mockRestore();
  });
});