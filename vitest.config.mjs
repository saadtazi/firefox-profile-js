export default {
  test: {
    globals: true,
    fileParallelism: false,
    include: ['test/**/*.spec.js'],
    exclude: ['node_modules', 'dist', '**/.next/**'],
    testTimeout: 15000,
    setupFiles: ['./test/vitest.setup.helpers.js'],
  },
};
