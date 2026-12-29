export default {
  test: {
    globals: true,
    fileParallelism: false,
    pool: 'forks',
    include: ['test/**/*.spec.{js,ts}'],
    exclude: ['node_modules', 'dist', '**/.next/**'],
    testTimeout: 45000,
  },
};
