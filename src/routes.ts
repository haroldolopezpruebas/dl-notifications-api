import { Express } from 'express';
// ROUTES CONTROLLERS
import emailsController from './controllers/email.controller';
import healthController from './controllers/health.controller';
import appsController from './controllers/apps.controller';
import notificationSpecsController from './controllers/notification_specs.controller';
import notificationsController from './controllers/notifications.controller';
import notificationsSpotController from './controllers/notification_spot.controller';
import dataEntriesController from './controllers/InboundAlerts/dataEntries.controller';
import historicLoadController from './controllers/InboundAlerts/historicLoads.controller';
import responsablesController from './controllers/InboundAlerts/responsables.controller';

const routes = (app: Express): void => {
  app.use('/v1/health', healthController);
  app.use('/v1/emails', emailsController);
  app.use('/v1/apps', appsController);
  app.use('/v1/data_entries', dataEntriesController);
  app.use('/v1/historic_load', historicLoadController);
  app.use('/v1/responsables', responsablesController);
  app.use('/v1/notification_specs', notificationSpecsController);
  app.use('/v1/notifications', notificationsController);
  app.use('/v1/notifications_spot', notificationsSpotController);
};
export default routes;
