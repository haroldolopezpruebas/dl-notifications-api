import { Request } from 'express';
import use_pagination from '../../src/utils/use_pagination';
import { createRequest, MockRequest } from 'node-mocks-http';

describe('Utils ~ Use Pagination Testing', () => {
  it('Should return an array as a response ~ Pagination disabled', () => {
    let mockRequest: MockRequest<Request> = createRequest();
    mockRequest.headers['paginated'] = 'false';

    let resp = use_pagination(mockRequest);
    expect(resp).toBeInstanceOf(Array);
    expect(resp[0]).toBe(false);
  });

  it('Should return an array as a response ~ Pagination undefined', () => {
    let mockRequest: MockRequest<Request> = createRequest();
    mockRequest.headers['paginated'] = undefined;

    let resp = use_pagination(mockRequest);
    expect(resp).toBeInstanceOf(Array);
    expect(resp[0]).toBe(true);
    expect(resp[1]).toBe(20);
    expect(resp[2]).toBe('eyJuZXh0X3BhZ2UiOjEsImNvbmZpZyI6ImVuY29kZWQifQ==');
    expect(resp[3]).toBe(0);
  });

  it('Should return an array as a response ~ Pagination enabled ~ Without providing a continuation token', () => {
    let mockRequest: MockRequest<Request> = createRequest();
    mockRequest.headers['paginated'] = 'true';
    mockRequest.query.page_size = '10';

    let resp = use_pagination(mockRequest);
    expect(resp).toBeInstanceOf(Array);
    expect(resp[0]).toBe(true);
    expect(resp[1]).toBe(10);
    expect(resp[2]).toBe('eyJuZXh0X3BhZ2UiOjEsImNvbmZpZyI6ImVuY29kZWQifQ==');
    expect(resp[3]).toBe(0);
  });

  it('Should return an array as a response ~ Pagination enabled ~ Providing a continuation token', () => {
    let mockRequest: MockRequest<Request> = createRequest();
    mockRequest.headers['paginated'] = 'true';
    mockRequest.headers['x-continuation-token'] =
      'eyJ0b2tlbiI6Ii1SSUQ6flMyd2JBTk5nQkdjVEFBQUFBQUFBQUE9PSNSVDoxI1RSQzoxOSNJU1Y6MiNJRU86NjU1NTEiLCJyYW5nZSI6eyJtaW4iOiIiLCJtYXgiOiIwNUMxQUYwRjg3QzNFMCJ9fQ==';

    let resp = use_pagination(mockRequest);
    expect(resp).toBeInstanceOf(Array);
    expect(resp[0]).toBe(true);
    expect(resp[1]).toBe(20);
    expect(resp[2]).toBe('eyJuZXh0X3BhZ2UiOm51bGwsImNvbmZpZyI6ImVuY29kZWQifQ==');
    expect(resp[3]).toBe(NaN);
  });
});