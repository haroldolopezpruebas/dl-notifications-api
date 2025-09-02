export interface SendEmailRequest {
  async: boolean;
  sender_name: string;
  from: string;
  subject: string;
  to: Array<string>;
  cc?: Array<string>;
  bcc?: Array<string>;
  text?: string;
  html?: string;
}
