import * as expressValidator from 'express-validator';
import { Request, Response } from 'express';
import { Result, ValidationError, ErrorFormatter } from 'express-validator';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import validationsHandler from '../../../src/middlewares/validators/validator';

jest.mock('express-validator', () => {
  const originalModule = jest.requireActual('express-validator');
  return {
    __esModule: true,
    ...originalModule,
    validationResult: jest.fn(),
  };
});

describe('Middlwares/Validators ~ Validator Testing', () => {
  let mockRequest: MockRequest<Request>;
  let mockResponse: MockResponse<Response>;
  const errorFormatter: ErrorFormatter = ({ location, msg, param }: ValidationError) => {
    return `${location}[${param}]: ${msg}`;
  };

  it('Should test validationsHandler function returning value from next() function', () => {
    mockRequest = createRequest();
    mockResponse = createResponse();
    let mockNext = jest.fn(() => 'test-value-return-from-next-function');
    jest.spyOn(expressValidator, 'validationResult').mockReturnValue(new Result<ValidationError>(errorFormatter, []));

    const mockVH = validationsHandler(mockRequest, mockResponse, mockNext);
    expect(mockVH).toBe('test-value-return-from-next-function');
  });

  it('Should test validationsHandler function adding error values to response', () => {
    mockRequest = createRequest();
    mockResponse = createResponse();
    let mockNext = jest.fn(() => 'test-value-return-from-next-function');
    jest.spyOn(expressValidator, 'validationResult').mockReturnValue(
      new Result<ValidationError>(errorFormatter, [
        {
          msg: 'test-error-message',
          param: 'test-param-message',
          value: 'test-param-value',
          location: 'body',
        },
      ])
    );

    validationsHandler(mockRequest, mockResponse, mockNext);
    expect(mockResponse.statusCode).toBe(404);
  });
});
