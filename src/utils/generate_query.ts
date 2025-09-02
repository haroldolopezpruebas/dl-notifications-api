import { Request, Response } from 'express';
import { ModelCtor, FindAndCountOptions, FindOptions, Model, literal } from 'sequelize';
import parseOData from '@wesselkuipers/odata-sequelize';
import { generate_odata_sequelize } from 'wm-node-sql-query-dependency';

import db from '../repositories/sequelize';
import use_params from './use_params';
import use_pagination from './use_pagination';
import return_get_response from './get_response';

const { sequelize } = db;

const generate_query = async (
  req: Request,
  res: Response,
  model: ModelCtor<Model<any, any>>,
  options: FindAndCountOptions | FindOptions
) => {
  const [isPaginated, rows_per_page, continuation_token, offset] = use_pagination(req);
  const [filters, columns, group, order, distinct, favorites] = use_params(req);

  let filters_parsed_to_sequelize: any[] = [];
  let filters_normal: any = {};
  let order_parsed_to_sequelize: any = { order: [] };
  let order_by_favorites: any;

  try {
    let result: any = '';
    if (filters) {
      filters_parsed_to_sequelize = await resolve_promises_filters(filters);
    }
    filters_normal = get_normal_filters(filters_parsed_to_sequelize);

    if (order) {
      const oData_to_parse = await generate_odata_sequelize(undefined, order);
      const resp_parsed = await parseOData(oData_to_parse, sequelize);
      order_parsed_to_sequelize = resp_parsed;
    } else {
      order_by_favorites =
        favorites.length > 0
          ? [
              [literal(generate_case_to_order(favorites, model)), 'ASC'],
              ['id', 'ASC'],
            ]
          : undefined;
    }

    let newIncludes;
    if (options.include) {
      newIncludes = set_additional_filters(options.include, filters_parsed_to_sequelize);
    }

    if (distinct) {
      result = await model.findAll({
        ...options,
        where: { ...options.where, ...filters_normal.where },
        attributes: columns,
        group: group,
        order: order ? [...order_parsed_to_sequelize.order] : order_by_favorites,
        include: [],
      });
    } else {
      if (isPaginated) {
        const infoOptions = {
          ...options,
          where: { ...options.where, ...filters_normal.where },
          attributes: columns,
          order: order ? [...order_parsed_to_sequelize.order] : order_by_favorites,
          include: newIncludes,
        };
        result = await model.findAll({
          ...infoOptions,
          limit: rows_per_page,
          offset: offset,
        });
        const count = await model.findAll(infoOptions);

        result = { rows: result, count: count.length };
      } else {
        result = await model.findAll({
          ...options,
          where: { ...options.where, ...filters_normal.where },
          attributes: columns,
          order: order ? [...order_parsed_to_sequelize.order] : order_by_favorites,
          include: newIncludes,
        });
      }
    }
    return return_get_response(res, result, isPaginated, distinct, rows_per_page, continuation_token);
  } catch (error) {
    throw new Error(error as string);
  }
};

const parsing_filter = (filter: any, filters: any) =>
  new Promise(async (resolve, reject) => {
    try {
      const oData_to_parse = await generate_odata_sequelize(filters[filter], undefined);
      const resp_parsed = await parseOData(oData_to_parse, sequelize);
      resolve({ [filter]: resp_parsed });
    } catch (error) {
      reject(error);
    }
  });

const resolve_promises_filters = async (filters: any) => {
  const promises = Object.keys(filters).map(async (filter: any) => parsing_filter(filter, filters));
  return await Promise.all(promises);
};

const set_additional_filters = (includes: any, filters: any[]) => {
  return includes.map((incl: any) => {
    if (incl.association) {
      filters.forEach((filter) => {
        if (Object.keys(filter)[0] === incl.association) {
          const options = filter[Object.keys(filter)[0]];
          incl = { ...incl, where: { ...incl.where, ...options.where } };
        }
      });
    }
    return incl;
  });
};

const get_normal_filters = (filters: any[]) => {
  let normal_filters = {};
  filters.forEach((filter) => {
    if (Object.keys(filter)[0] === 'default') {
      normal_filters = filter[Object.keys(filter)[0]];
    }
  });
  return normal_filters;
};

const generate_case_to_order = (favorites: string[], model: ModelCtor<Model<any, any>>) => {
  const tableName: any = model.getTableName();
  let query = 'CASE ';
  favorites.forEach((fav, i) => {
    query += `WHEN [${tableName.name}].id = '${fav}' THEN ${i + 1} `;
  });
  query += `ELSE ${favorites.length + 1} END`;

  return query;
};

export default generate_query;
