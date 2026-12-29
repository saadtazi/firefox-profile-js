export default {
  test: {
    globals: true,
    fileParallelism: false,
    include: ['test/**/*.spec.ts'],
    exclude: ['node_modules', 'dist', '**/.next/**'],
    testTimeout: 15000,
  },
};
