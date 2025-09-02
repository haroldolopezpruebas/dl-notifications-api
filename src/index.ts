import config from 'config';
import app from './app';
import db from './repositories/sequelize'

let port = config.get('port');

if (config.util.getEnv('NODE_ENV') === 'development') {
  process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '0';
}

if (config.util.getEnv('NODE_ENV') === 'production') {
  port = process.env.PORT;
}

if (!port) {
  process.exit(1);
}
const PORT: number = parseInt(port as string, 10);

/**
 * Server Activation
 */
const server = app.listen(PORT, async () => {
  try {
    const s = db.sequelize;
    await s.authenticate();
    console.log('DB CONNECTED');
    console.log(`Listening on port ${PORT}`);
  } catch (error) {
    console.log(error);
    process.exit(-1);
  }
});
/**
 * Webpack HMR Activation
 */
type ModuleId = string | number;

interface WebpackHotModule {
  hot?: {
    data: any;
    accept(dependencies: string[], callback?: (updatedDependencies: ModuleId[]) => void): void;
    accept(dependency: string, callback?: () => void): void;
    accept(errHandler?: (err: Error) => void): void;
    dispose(callback: (data: any) => void): void;
  };
}

declare const module: WebpackHotModule;

if (module.hot) {
  module.hot.accept();
  module.hot.dispose(() => server.close());
}
