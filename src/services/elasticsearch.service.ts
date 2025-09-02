import config from 'config';
import { Client } from '@elastic/elasticsearch';
import { v4 as uuid } from 'uuid';

export default class ElasticSearchClient {
  client: Client;
  constructor(
    client: Client = new Client({
      nodes: config.get('elasticsearch.nodes') as string[],
    })
  ) {
    this.client = client;
  }

  async getDocumentsByIndex(index: string) {
    return await this.client.search({
      index: index,
    })
  }

  async getMetricsByIndex(
    index: string, 
    filters: any = {},
    page_size: any = undefined
    ) {
      const { username, user_id, start_date, end_date } = filters
      const must: any = []

      if (start_date && end_date) {
        must.push({
          "range": {
            "date": { 
              "gte": start_date,
              "lte": end_date 
            }
          }
        })
      }

      if (user_id) {
        must.push({
          "term": {
            "user_id.keyword": {
              "value": user_id
            }
          }
        })
      }
  
      if (username) {
        must.push({
          "term": {
            "username.keyword": {
              "value": username
            }
          }
        })
      }

      const query: any = {
        index: index,
        track_total_hits: true,
        "body": {
          "query": {
            "bool": {
              "must": must
            }
          },
          "sort": {
              "date": {
                "order" : "asc"
              }
            }
        }
      }

      if(page_size && page_size <= 1000) {
        return await this.client.search({ ...query, size: page_size })
      } else {
        return await this.getAllDocumentsByPageSize(query)
      }
  }

  async getAllDocumentsByPageSize (query: any) {
    let continuation_token: any = {
      from: 0,
      size: 1000,
    };

    let resp = await this.client.search({ ...query, size: continuation_token.size })

    if (resp.statusCode === 200) {
      let datalist = resp.body.hits.hits;
      let datatotal = resp.body.hits.total.value;

      while (continuation_token.from + continuation_token.size < datatotal) {
        continuation_token = { ...continuation_token, from: continuation_token.from + continuation_token.size };
        resp = await this.client.search({ ...query, from: continuation_token.from, size: continuation_token.size })
      
        datalist = [ ...datalist, ...resp.body.hits.hits ]
      }

      resp.body.hits.hits = datalist
      return resp
    }

  }

  async createDocument(index: string, document: any) {
    return this.client.create({
      id: uuid(),
      index: index,
      refresh: false,
      body: document,
    });
  }

  async indexExists(index: string): Promise<Boolean> {
    return this.client.indices
      .exists({
        index: index,
      })
      .then(function (exists: any) {
        if (exists.statusCode == 200) {
          return true;
        } else {
          return false;
        }
      })
      .catch((err) => Promise.reject(err));
  }
}
