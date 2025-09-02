import { auth_iam } from 'wm-node-auth-dependency';
import Mailer from './../services/mailer.service';
import express, { Request, Response, response } from 'express';
import postValidation from '../middlewares/validators/email/post';
import validatorMiddleware from '../middlewares/validators/validator';
import { ApiError, handleError } from '../error';
import { SendEmailRequest } from '../models/email.interface';
import config from 'config';
import { getUsersByAppId } from '../services/argos.service';
import validator from 'validator';

export const senderName: string = config.get('mailer.sender.name');
export const senderAddress: string = config.get('mailer.sender.email');


const router = express.Router();

export const mailer: Mailer = new Mailer();

router.post('/', postValidation, validatorMiddleware, async (req: Request, res: Response) => {
  try {
    const sendEmailRequest = req.body as SendEmailRequest;

    const sendMailPromise = mailer.sendEmail(sendEmailRequest);
    if (sendEmailRequest.async) {
      res.status(202).json({
        success: true,
      });
    } else {
      await sendMailPromise;
      res.status(200).json({
        success: true,
      });
    }
    return;
  } catch (err) {
    handleError(err, req, res);
  }
});

router.post('/argos/apps', auth_iam, async (req: Request, res: Response) => {
  try {

    const appCd = req.headers['x-appid-argos']?.toString();
    
    const {
      subject,
      html
    } = req.body;

    let users: any;
    if (appCd != undefined) {
      users = await getUsersByAppId(validator.trim(appCd));
    }
    
    if(!users.data) {
      return handleError(new ApiError(500, "Server Error"), req, res);
    } 
    
    const to: Array<string> = users.data.map((user: any) => user.user_mail);

    const emailRequest: SendEmailRequest = {
      async: true,
      subject: subject,
      to: [],
      from: senderAddress,
      sender_name: senderName,
      cc: [],
      bcc: to,
      html: html, 
    };

    const sendMailPromise = mailer.sendEmail(emailRequest);
    if (emailRequest.async) {
      return res.status(202).json({
        success: true,
      });
    } else {
      await sendMailPromise;
      return res.status(200).json({
        success: true,
      });
    }
  } catch (e) {
    console.log(e);
    return handleError(new ApiError(500, "Server Error"), req, res);
  }
})

export default router;
