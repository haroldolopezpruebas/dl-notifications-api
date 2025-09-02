export const resp = '';
export const read_file = jest.fn().mockReturnValue(resp);
const mock = jest.fn().mockImplementation(() => {
  return {
    read_file: read_file,
  };
});
export default mock;
