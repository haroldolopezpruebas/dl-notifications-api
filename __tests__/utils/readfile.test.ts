import ReadFileUtil from '../../src/utils/readfile';
const fs = require('fs');

describe('Utils ~ Read File Testing', () => {
  it('Should test the catch part of read_file', async () => {
    const rfu: ReadFileUtil = new ReadFileUtil();
    try {
      rfu.read_file('example.txt');
    } catch (e) {
      expect(e.code).toEqual('ENOENT');
    }
  });

  it('Should return the data from read file', () => {
    const rfu: ReadFileUtil = new ReadFileUtil();
    const readFileSyncSpy = jest.spyOn(fs, 'readFileSync').mockImplementation(() => 'data-from-file');
    expect(rfu.read_file('some-path')).toBe('data-from-file');
    readFileSyncSpy.mockRestore();
  });
});
