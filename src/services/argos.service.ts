import fetch from 'node-fetch';
import config from 'config';
import ReadFileUtil from '../utils/readfile';

export const ReadUtil: ReadFileUtil = new ReadFileUtil();
const { read_file } = ReadUtil;

export const getUsersByAppId = async (
    appCd: string,
): Promise<any> => {
  try {
    
    let apiCd: any = read_file(config.get("api_key"));
    let argos_base_url: any = config.get("argos_api");
    let url = encodeURI(`${argos_base_url.base_url}user/by/app`);

    let requestConfig = {
      method: 'GET',
      headers: {
        "Accept": "application/json",
        "Content-type": "application/json",
        "x-api-key": apiCd,
        "x-appid-argos": appCd
      },
    };

    const res = await fetch(url, requestConfig);
    const [status, jsonData] = await Promise.all([res.status, res.json()]);
    return jsonData;
    // return { status: status, data: jsonData };

  } catch (error) {
    console.log("🚀 ~ file: argos.service.ts:28 ~ error:", error)
    throw error;
  }
};

export const postAuditLog = async (
    iam_token: any,
    body: any,
  ): Promise<any> => {
    try {
      
      let argos_base_url: any = config.get("argos_api");
      let url = encodeURI(`${argos_base_url.base_url}auditLogs/`);
      let requestConfig = {
        method: 'POST',
        headers: {
          "Accept": "application/json",
          "Content-type": "application/json",
          "WM_SEC.AUTH_TOKEN": iam_token,
        },
        body: JSON.stringify(body)
      };

      const res = await fetch(url, requestConfig);
      const [status, jsonData] = await Promise.all([res.status, res.json()]);
      return { status: status, data: jsonData };

    } catch (error) {
      console.log("🚀 ~ file: argos.service.ts:41 ~ error:", error)
      throw error;
    }
};