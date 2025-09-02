import { UnauthenticatedError } from './../../error';
import { Response, Request, NextFunction } from 'express';
import { handleError } from '../../error';

// Extender el tipo Request para incluir la propiedad appCd.
interface CustomRequest extends Request {
  appCd?: string;
}

const apiKeyHandler = (req: CustomRequest, res: Response, next: NextFunction): void => {
  let apiKey = req.header('x-api-key-app');
  if (apiKey == undefined) {
    apiKey = req.body["x-api-key-app"];
    if(apiKey == undefined) {
      handleError(new UnauthenticatedError('Unauthenticated'), req, res);
      return;
    }
  }
  req.appCd = apiKey;
  next();
};

export default apiKeyHandler;
