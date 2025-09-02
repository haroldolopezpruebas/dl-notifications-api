import config from 'config';
import { v4 as uuid } from 'uuid';
import { NotificationTemplateType, SplunkNotification } from '../../src/models/app.interface';
import SplunkService from '../../src/services/splunk.service';

jest.mock('config');

describe('SplunkService', () => {
  let splunkService: SplunkService;
  let splunkLog: SplunkNotification;
  let document: any;

  beforeEach(() => {
    splunkService = new SplunkService();
    splunkLog = {
      enviroment: 'dev',
      message: 'test-message',
      'mls-cluster': 'test-cluster',
      'mls-index': 'test-index',
      type: NotificationTemplateType.SPLUNK,
      splunk_index: '',
      application_name: '',
      datetime: new Date(),
      response_time_ms: 0,
      endpoint: '',
      action: '',
      response_http_status_code: 0,
      response_http_status_code_type: 0,
      response_bytes_size: 0,
      user_id: '',
      request_id: '',
    };
    document = {
      application_name: 'testApp',
      time: '2021-01-01T00:00:00Z',
      duration: 100,
      endpoint: '/api/test',
      action: 'GET',
      response_http_status_code: '200',
      response_http_status_code_type: '2xx',
      response_bytes_size: 1024,
      user_id: '123456',
      request_id: 'abc123',
      label: 'testLabel',
    };
    jest.spyOn(config, 'get').mockReturnValueOnce('mocked_index');
    jest.spyOn(config, 'get').mockReturnValueOnce('mocked_cluster');
    jest.spyOn(config, 'get').mockReturnValueOnce('mocked_mls_index');
    jest.spyOn(config, 'get').mockReturnValueOnce('mocked_namespace');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createLog', () => {
    it('should create a log with correct data', async () => {
      const expectedLog = {
        metadata: {
          labels: 'testLabel',
          app: 'testApp',
          'mls-cluster': 'mocked_cluster',
          'mls-index': 'mocked_mls_index',
          name: 'testApp',
          namespace: 'mocked_namespace',
        },
        log: {
          environment: 'dev',
          message: 'test-message',
          'mls-cluster': 'test-cluster',
          'mls-index': 'test-index',
          type: 'splunk',
          splunk_index: 'mocked_index',
          application_name: 'testApp',
          datetime: new Date('2021-01-01T00:00:00Z'),
          response_time_ms: 100,
          endpoint: '/api/test',
          action: 'GET',
          response_http_status_code: '200',
          response_http_status_code_type: '2xx',
          response_bytes_size: 1024,
          user_id: '123456',
          request_id: 'abc123',
        },
      };

      const consoleSpy = jest.spyOn(console, 'log');
      await splunkService.createLog(splunkLog, document);

      expect(config.get).toHaveBeenCalledTimes(4);
      expect(config.get).toHaveBeenNthCalledWith(1, 'splunk.splunk_index');
      expect(config.get).toHaveBeenNthCalledWith(2, 'splunk.mls_cluster');
      expect(config.get).toHaveBeenNthCalledWith(3, 'splunk.mls_index');
      expect(config.get).toHaveBeenNthCalledWith(4, 'splunk.namespace');
      expect(consoleSpy).toHaveBeenCalledTimes(1);
    });
  });
});