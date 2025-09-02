import config from 'config';
import { SplunkNotification } from '../models/app.interface';

export default class SplunkService {
  constructor() {}

  async createLog(splunkLog: SplunkNotification, document: any) {
    splunkLog.splunk_index = config.get('splunk.splunk_index');
    splunkLog.application_name = document.application_name;
    splunkLog.datetime = new Date(document.time);
    splunkLog.response_time_ms = document.duration;
    splunkLog.endpoint = document.endpoint;
    splunkLog.action = document.action;
    splunkLog.response_http_status_code = document.response_http_status_code;
    splunkLog.response_http_status_code_type = document.response_http_status_code_type;
    splunkLog.response_bytes_size = document.response_bytes_size;
    splunkLog.user_id = document.user_id;
    splunkLog.request_id = document.request_id;

    let log = {
      metadata: {
        labels: document.label,
        app: document.application_name,
        'mls-cluster': config.get('splunk.mls_cluster'),
        'mls-index': config.get('splunk.mls_index'),
        name: document.application_name,
        namespace: config.get('splunk.namespace'),
      },
      log: splunkLog,
    };

    console.log(JSON.stringify(log));
  }
}
