const ImageKit = require('imagekit');
const env = require('./env');

const imagekit = new ImageKit({
  publicKey: env.imagekit.publicKey,
  privateKey: env.imagekit.privateKey,
  urlEndpoint: env.imagekit.urlEndpoint,
});

module.exports = imagekit;
