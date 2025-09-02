import { Request } from 'express';
import { toList, toSort, toTree } from 'wm-common-node-dependecy';
import { replace_double_quotes } from './string_functions';

const use_params = (req: Request): any[] => {
  let filters: any;
  let columns: any;
  let group: any;
  let order: any;
  let distinct: any = false;
  let favorites: string[] = [];

  if (req.headers['filters']) {
    const filtersGroups: any = {};
    const headerFilters: any = toTree(req.headers['filters'].toString());

    if (headerFilters.value === '=') {
      filtersGroups[headerFilters.children[1].getValue] = toTree(
        replace_double_quotes(headerFilters.children[0].getValue)
      );
    } else {
      headerFilters.children.map((child: any) => {
        filtersGroups[child.children[1].getValue] = toTree(replace_double_quotes(child.children[0].getValue));
      });
    }

    filters = filtersGroups;
  }

  if (req.headers['columns']) {
    if (req.headers['columns'] !== '') {
      const cols: any = req.headers['columns'];
      columns = toList(cols);
    }
  }
  if (req.headers['order']) {
    order = toSort(req.headers['order'].toString());
  }
  if (req.headers['group']) {
    if (req.headers['group'] !== '') {
      const group_by: any = req.headers['group'];
      group = toList(group_by);
    }
  }
  if (req.headers['distinct']) {
    if (req.headers['distinct'].toString() === 'true') {
      distinct = true;
    }
  }

  if (req.headers['favorites']) {
    if (req.headers['favorites'] !== '') {
      const fav: any = req.headers['favorites'];
      favorites = toList(fav);
    }
  }

  return [filters, columns, group, order, distinct, favorites];
};

export default use_params;
