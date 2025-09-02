module.exports = {
  moduleFileExtensions: ['ts', 'tsx', 'js', 'node'],
  testEnvironment: 'node',
  collectCoverage: true,
  coverageReporters: ['text', 'text-summary', 'json', 'html', 'lcov'],
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      {
        tsconfig: 'tsconfig.json',
      },
    ],
  },
  collectCoverageFrom: [
    '<rootDir>/src/**/*.{js,jsx,ts,tsx}',
    '!<rootDir>/src/**/*.style?(s).{ts,js,jsx}',
    '!<rootDir>/src/**/*.type?(s).{ts,tsx}',
    '!<rootDir>/node_modules/',
    '!<rootDir>/mock-server/',
    '!<rootDir>/readme/',
    '!<rootDir>/testing/',
    '!<rootDir>/src/assets/images/*.ts',
  ],
  testResultsProcessor: 'jest-sonar-reporter',
  coverageDirectory: '<rootDir>/test/coverage',
  testMatch: ['**/__tests__/*.+(ts|tsx|js)', '**/__tests__/**/*.+(ts|tsx|js)'],
  moduleNameMapper: {
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$':
      '<rootDir>/testing/fileMock.ts',
    '\\.svg': '<rootDir>/testing/svgMock.js',
  },
  coverageThreshold: {
    './src/': {
      branches: 1,
      functions: 1,
      lines: 1,
      statements: 1,
    },
  },
  verbose: false,
  globals: {
    globalVar: "test global variable!"
  },
  reporters: [
    "@walmartlabs/jest-reporter-testburst"
  ],
};