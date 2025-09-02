export const createDocument = jest.fn().mockReturnValue(Promise.resolve({}));
const mock = jest.fn().mockImplementation(() => {
  return {
    createDocument: createDocument,
  };
});

export default mock;
