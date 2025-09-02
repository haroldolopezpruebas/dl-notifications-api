import { body, oneOf } from 'express-validator';

const validations = [
  // name
  body('async').optional(),
  body('async')
    .customSanitizer((value: any) => {
      if (value === undefined) {
        return true;
      }
      return value;
    })
    .if(body('async').exists())
    .isBoolean()
    .withMessage("Invalid field 'async'"),

  // sender_name
  body('sender_name').exists().withMessage("Missing field 'sender_name'"),
  body('sender_name').if(body('sender_name').exists()).isString().notEmpty().withMessage("Invalid field 'sender_name'"),

  // from
  body('from').exists().withMessage("Missing field 'from'"),
  body('from').if(body('from').exists()).isEmail().notEmpty().withMessage("Invalid field 'from'"),

  // subject
  body('subject').exists().withMessage("Missing field 'subject'"),
  body('subject').if(body('subject').exists()).isString().notEmpty().withMessage("Invalid field 'subject'"),

  // to
  body('to').exists().withMessage("Missing field 'to'"),
  body('to').if(body('to').exists()).isArray({ min: 1 }).withMessage("Invalid field 'to'"),
  body('to.*').isEmail().withMessage('Is not an email address'),

  // cc
  body('cc').optional(),
  body('cc').if(body('cc').exists()).isArray({ min: 1 }).withMessage("Invalid field 'cc'"),
  body('cc.*').isEmail().withMessage('Is not an email address'),

  // bcc
  body('bcc').optional(),
  body('bcc').if(body('bcc').exists()).isArray({ min: 1 }).withMessage("Invalid field 'bcc'"),
  body('bcc.*').isEmail().withMessage('Is not an email address'),

  oneOf(
    [
      // text
      [
        body('text').exists(),
        body('text').if(body('text').exists()).isString().notEmpty().withMessage("Invalid field 'text'"),
        body('html').not().exists(),
      ],
      [
        // html
        body('html').exists(),
        body('html').if(body('html').exists()).isString().notEmpty().withMessage("Invalid field 'html'"),
        body('text').not().exists(),
      ],
    ],
    "Only one of 'text' or 'html' fields are accepted"
  ),
];

export default validations;
