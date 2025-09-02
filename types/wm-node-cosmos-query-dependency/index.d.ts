declare module 'wm-node-cosmos-query-dependency' {
  abstract class Cosmos_db_filters {
    public operation: string;
    public collection: string;

    public query: string;
    public values: any[];
    public query_spec: object;
    join(collection: string, fields: Object, type: string): this;
    where(fields: String | Object, operator?: string, separator?: string): this;
    where_array(fields: Array<Object>, separator?: string): this;
    and_where_array(fields: Array<Object>, separator?: string): this;    
    where_array_contains(field: string, userType?: string): this;
    where_startwith(fields: Object, separator?: string): this;
    and_where_startwith(fields: Object, separator?: string): this;
    or(fields: Object, operator?: string, separator?: string): this;
    groupby(columns: string | string[]): this;
    orderby(columns: string | string[]): this;
    toString(): string;
  }
  class generate extends Cosmos_db_filters {}
  function generate_select(collection: string, columns?: string | string[]): generate;
  function generate_select_odata(collection: string, columns: string[], filters?: any, order?: any, group?: any): any;
  function generate_select_distinct(collection: string, columns: string[], filters?: any): any;
  function generate_select_count(collection: string, filters?: any): any;
}