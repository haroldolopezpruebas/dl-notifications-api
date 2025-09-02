import { Response } from 'express';

const return_get_response = async (
  res: Response,
  resp: any,
  isPaginated: boolean,
  distinct: boolean,
  rows_per_page?: number,
  continuation_token?: string
) => {
  if (isPaginated && !distinct) {
    return res.status(200).json({
      data: resp.rows,
      count: resp.count,
      page_size: rows_per_page,
      continuation_token: resp.count > resp.rows.length && resp.rows.length > 0 ? continuation_token : '',
    });
  } else {
    return res.status(200).json({
      data: resp,
      count: resp.length,
      page_size: resp.length,
      continuation_token: '',
    });
  }
};

export default return_get_response;
