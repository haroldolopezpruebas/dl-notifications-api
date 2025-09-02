import { NotificationTemplate } from './app.interface';

export interface Spot_Notificacion extends NotificationTemplate {
  id?: string;
  type_notification: 'spot' | 'email' | 'both';
  subject: string;
  to: string[]; // list of emails
  walmart_users: string[]; // listo of users
  cc?: string[]; // optional
  bcc?: string[]; // optional
  html_template?: string;
  message?: string;
  creation_date: number | string;
  update_date: number | string;
  readed: boolean;
}
