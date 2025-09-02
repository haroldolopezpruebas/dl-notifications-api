export interface App {
  id: string;
  app_name: string;
  app_group: string;
  notification_specs: Array<NotificationSpec>;
  created_at: string;
  created_by: string;
  updated_by: string;
  updated_at: string;
}
export interface NotificationSpec {
  id?: string;
  name: string;
  notification_templates: Array<NotificationTemplate>;
}

export enum NotificationTemplateType {
  EMAIL_TEXT = 'email_text',
  EMAIL_HTML = 'email_html',
  INDEXED = 'indexed',
  SPOT = 'spot',
  SPLUNK = 'splunk',
  ARGOSAUDIT = 'argos_audit_log'
}

export interface NotificationTemplate {
  id?: string;
  type: NotificationTemplateType;
}

export interface EmailTextNotification extends NotificationTemplate {
  subject: string;
  to: string[];
  cc: string[];
  bcc: string[];
  text_template: string;
}

export interface EmailHtmlNotification extends NotificationTemplate {
  subject: string;
  to: string[];
  cc: string[];
  bcc: string[];
  html_template: string;
}

export interface IndexedNotification extends NotificationTemplate {
  index_name: string;
}

export interface SplunkNotification extends NotificationTemplate {
  splunk_index: string;
  application_name: string;
  enviroment: string;
  datetime: Date;
  response_time_ms: number | undefined;
  user_id: string;
  action: string;
  endpoint: string;
  message: string;
  response_http_status_code?: number;
  response_http_status_code_type?: number;
  request_id?: string;
  response_bytes_size?: number;
  'mls-cluster': string;
  'mls-index': string;
}
