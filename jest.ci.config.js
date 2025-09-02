const jestConfig = require('./jest.config');

module.exports = Object.assign(jestConfig, {
  reporters: [
    [
      'jest-sonar',
      {
        outputName: 'jest-test-report.xml',
      },
    ],
  ],
});
