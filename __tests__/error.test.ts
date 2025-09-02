import * as expressValidator from 'express-validator';
import { Request, Response } from 'express';
import { Result, ValidationError, ErrorFormatter } from 'express-validator';
import { createRequest, createResponse, MockRequest, MockResponse } from 'node-mocks-http';
import { ApiError, handleError, NotFoundError, UnauthenticatedError } from '../src/error';

jest.mock('express-validator', () => {
  const originalModule = jest.requireActual('express-validator');
  return {
    __esModule: true,
    ...originalModule,
    validationResult: jest.fn(),
  };
});

describe('Error Class Testing', () => {
  let request: MockRequest<Request>;
  let response: MockResponse<Response>;
  const errorFormatter: ErrorFormatter = ({ location, msg, param }: ValidationError) => {
    return `${location}[${param}]: ${msg}`;
  };

  it('Should create an error class', () => {
    const obj = new ApiError(401, 'test-message');
    expect(obj.statusCode).toBe(401);
    expect(obj.message).toBe('test-message');
  });

  it('Should create a NotFound error class', () => {
    const obj = new NotFoundError('test-message');
    expect(obj.statusCode).toBe(404);
    expect(obj.message).toBe('test-message');
  });

  it('Should create a UnauthenticatedError error class', () => {
    const obj = new UnauthenticatedError('test-message');
    expect(obj.statusCode).toBe(401);
    expect(obj.message).toBe('test-message');
  });

  it('Should set error data to response', () => {
    response = createResponse();
    request = createRequest();
    jest
      .spyOn(expressValidator, 'validationResult')
      .mockReturnValueOnce(new Result<ValidationError>(errorFormatter, []));
    const custom = new ApiError(401, 'this-is-a-test-message');
    handleError(custom, request, response);
    expect(response.statusCode).toBe(401);
  });

  it('Should set error data to response ~ Sending empty custom error', () => {
    response = createResponse();
    request = createRequest();
    const mockFn = jest
      .spyOn(expressValidator, 'validationResult')
      .mockReturnValueOnce(new Result<ValidationError>(errorFormatter, []));
    handleError({}, request, response);
    expect(response.statusCode).toBe(500);
    mockFn.mockRestore();
  });

  it('Should set error data to response with errors array', () => {
    response = createResponse();
    request = createRequest();
    const mockFn = jest.spyOn(expressValidator, 'validationResult').mockReturnValueOnce(
      new Result<ValidationError>(errorFormatter, [
        {
          msg: 'test-error-message',
          param: 'test-param-message',
          value: 'test-param-value',
          location: 'body',
        },
      ])
    );
    const custom = new ApiError(401, 'this-is-a-test-message');
    handleError(custom, request, response);
    expect(response.statusCode).toBe(401);
    mockFn.mockRestore();
  });
});
