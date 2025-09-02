import {
  App,
  NotificationSpec,
  EmailTextNotification,
  EmailHtmlNotification,
  IndexedNotification,
  NotificationTemplateType,
} from './../../models/app.interface';

export const mockApp = {
  id: '1',
  app_name: 'test',
  app_group: 'group',
  notification_specs: [
    {
      id: "estenoesunid-pero-funciona",
      name: 'test',
      notification_templates: [
        {
          type: NotificationTemplateType.EMAIL_TEXT,
          to: ['test@mail.com'],
          cc: ['test@mail.com'],
          bcc: ['test@mail.com'],
          subject: 'test',
          text_template: 'test',
        } as EmailTextNotification,
        {
          type: NotificationTemplateType.EMAIL_HTML,
          to: ['test@mail.com'],
          cc: ['test@mail.com'],
          bcc: ['test@mail.com'],
          subject: 'test',
          html_template: 'test',
        } as EmailHtmlNotification,
        {
          type: NotificationTemplateType.INDEXED,
          index_name: 'test',
        } as IndexedNotification,
      ],
    } as NotificationSpec,
  ],
} as App;
export const createApp = jest.fn()
  .mockReturnValueOnce(Promise.resolve(mockApp))
  .mockRejectedValueOnce(new Error())
  .mockReturnValue(Promise.resolve(mockApp));
  
export const updateApp = jest.fn()
  .mockReturnValueOnce(Promise.resolve(mockApp))
  .mockRejectedValueOnce(new Error())
  .mockReturnValue(Promise.resolve(mockApp));

export const getApp = jest.fn()
  .mockReturnValueOnce(Promise.resolve(mockApp))
  .mockRejectedValueOnce(new Error())
  .mockReturnValue(Promise.resolve(mockApp));

export const deleteAppById = jest.fn()
  .mockReturnValueOnce(Promise.resolve(mockApp))
  .mockRejectedValueOnce(new Error())
  .mockReturnValue(Promise.resolve(mockApp));

export const getAppsWithFilters = jest.fn()
  .mockReturnValueOnce(Promise.resolve({
    resources: [1, 2, 3],
    headers: {}
  }))
  .mockRejectedValueOnce(new Error())
  .mockReturnValueOnce(Promise.resolve({
    resources: [1, 2, 3],
    headers: {}
  }))

const mock = jest.fn().mockImplementation(() => {
  return {
    createApp: createApp,
    updateApp: updateApp,
    getApp: getApp,
    deleteAppById: deleteAppById,
    getAppsWithFilters: getAppsWithFilters
  };
});

export default mock;
