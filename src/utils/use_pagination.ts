import { Request } from 'express';

const use_pagination = (req: Request): any[] => {
  const { paginated } = req.headers;
  const isPaginated = paginated === undefined ? true : paginated === 'true' ? true : false;

  if (isPaginated) {
    const rows_per_page = req.query.page_size ? parseInt(req.query.page_size.toString()) : 20;

    let continuation_token_encoded: any = req.headers['x-continuation-token']
      ? req.headers['x-continuation-token']
      : '';
    let continuation_token_decoded = { next_page: 0, config: 'decoded' };
    if (continuation_token_encoded) {
      continuation_token_decoded = JSON.parse(Buffer.from(continuation_token_encoded, 'base64').toString('ascii'));
    }

    const offset =
      continuation_token_decoded.next_page !== 0 ? rows_per_page * continuation_token_decoded.next_page : 0;

    const continuation_token = Buffer.from(
      JSON.stringify({ next_page: continuation_token_decoded.next_page + 1, config: 'encoded' })
    ).toString('base64');

    return [isPaginated, rows_per_page, continuation_token, offset];
  } else {
    return [isPaginated];
  }
};

export default use_pagination;
