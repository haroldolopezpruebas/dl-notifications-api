import fs from 'fs';
export default class ReadFileUtil {
  read_file = (path: string): string => {
    try {
      const data = fs.readFileSync(path, 'utf8');
      return data;
    } catch (err) {
      throw err;
    }
  };
}
