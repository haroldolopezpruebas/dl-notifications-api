import { Request } from 'express';
import use_params from '../../src/utils/use_params';
import { createRequest, MockRequest } from 'node-mocks-http';

describe('Utils ~ Use Params Testing', () => {
  it('Should return an array as a response ~ Providing one value as filter and other headers', () => {
    let mockRequest: MockRequest<Request> = createRequest();
    mockRequest.headers['filters'] = '{default:{$eq:\'{id:{$eq:"815D13B6-8DF3-4190-8B5D-23D1104475DB"}}\'}}';
    mockRequest.headers['columns'] = "{'id','xchng_rate_prch_amt','xchng_rate_sale_amt','dt_rate'}";
    mockRequest.headers['order'] = "{$DESC:{'rate_dt'}}";
    mockRequest.headers['group'] = "{'id'}";
    mockRequest.headers['distinct'] = 'true';
    mockRequest.headers['favorites'] = "{'id','rate_dt'}";

    let resp = use_params(mockRequest);
    expect(resp).toBeInstanceOf(Array);
    expect(resp[0]).toBeInstanceOf(Object);
    expect(resp[0].default).toBeInstanceOf(Object);
    expect(resp[0].default.children).toBeInstanceOf(Array);
    expect(resp[0].default.value).toBe('=');
    expect(resp[1]).toStrictEqual(['id', 'xchng_rate_prch_amt', 'xchng_rate_sale_amt', 'dt_rate']);
    expect(resp[2]).toStrictEqual(['id']);
    expect(JSON.stringify(resp[3])).toBe(
      '{"children":[{"children":[{"children":[],"value":["rate_dt"]}],"value":"DESC"}],"value":"SORT"}'
    );
    expect(resp[4]).toBe(true);
    expect(resp[5]).toStrictEqual(['id', 'rate_dt']);
  });

  it('Should return an array as a response ~ Providing multiple values as filters and without some headers', () => {
    let mockRequest: MockRequest<Request> = createRequest();
    mockRequest.headers['filters'] =
      "{default:{$eq:'{id:{$eq:\"815D13B6-8DF3-4190-8B5D-23D1104475DB\"}}'},default:{$eq:'{xchng_rate_sale_amt:{$eq:56}}'}}";
    mockRequest.headers['distinct'] = 'false';

    let resp = use_params(mockRequest);
    expect(resp).toBeInstanceOf(Array);
    expect(resp[0]).toBeInstanceOf(Object);
    expect(resp[0].default).toBeInstanceOf(Object);
    expect(resp[0].default.children).toBeInstanceOf(Array);
    expect(resp[0].default.value).toBe('=');
    expect(resp[1]).toBe(undefined);
    expect(resp[2]).toBe(undefined);
    expect(resp[3]).toBe(undefined);
    expect(resp[4]).toBe(false);
    expect(resp[5]).toStrictEqual([]);
  });

  it('Should return an array as a response ~ Without all headers', () => {
    let mockRequest: MockRequest<Request> = createRequest();

    let resp = use_params(mockRequest);
    expect(resp).toBeInstanceOf(Array);
    expect(resp[0]).toBe(undefined);
    expect(resp[1]).toBe(undefined);
    expect(resp[2]).toBe(undefined);
    expect(resp[3]).toBe(undefined);
    expect(resp[4]).toBe(false);
    expect(resp[5]).toStrictEqual([]);
  });
});