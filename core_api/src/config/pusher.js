const Pusher = require('pusher');
const env = require('./env');

const pusher = new Pusher({
  appId: env.pusher.appId,
  key: env.pusher.key,
  secret: env.pusher.secret,
  cluster: env.pusher.cluster,
  useTLS: true,
});

module.exports = pusher;
