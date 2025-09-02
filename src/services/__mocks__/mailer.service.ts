export const sendEmail = jest.fn().mockReturnValue(Promise.resolve({}));
const mock = jest.fn().mockImplementation(() => {
  return {
    sendEmail: sendEmail,
  };
});

export default mock;
