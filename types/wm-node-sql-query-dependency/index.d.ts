declare module 'wm-node-sql-query-dependency' {
  abstract class Cosmos_db_filters {
    public operation: string;
    public collection: string;

    public query: string;
    public values: any[];
    public query_spec: object;
    join(collection: string, fields: Object, type: string): this;
    where(fields: String | Object, operator?: string, separator?: string): this;
    or(fields: Object, operator?: string, separator?: string): this;
    groupby(columns: string | string[]): this;
    orderby(columns: string | string[]): this;
    toString(): string;
  }
  class generate extends Cosmos_db_filters {}
  function generate_odata_sequelize(filters?: any, order?: any): any;
}
