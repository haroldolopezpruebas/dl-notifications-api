/**
 * Required External Modules
//  */
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import helmet from 'helmet';
import logger from 'logops';
import routes from './routes';
import swagger_ui from 'swagger-ui-express';
import * as swagger_document from './swagger.json';

/**
 * App Variables
 */
const expressLogging = require('express-logging');
const app = express();

/**
 *  App Configuration
 */
app.use(helmet());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cors());
app.use(express.json());
app.use(expressLogging(logger));

/**
 *  App Router config
 */
routes(app);
app.use('/v1/swagger', swagger_ui.serve, swagger_ui.setup(swagger_document));

export default app;
