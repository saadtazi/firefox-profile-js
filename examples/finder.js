import Finder from '../lib/profile_finder.js';

const t = new Finder();
t.readProfiles(() => {
  console.log(t.profiles);
  console.log('>> ', t.getPath('default'));
  console.log('>> ', t.getPath('test-ext-user'));
});
