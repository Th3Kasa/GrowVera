// Preloaded by cell:test: any real network call from the code under test throws.
const boom = () => {
  throw new Error("real network call attempted in an offline test");
};
globalThis.fetch = boom;
const net = require("node:net");
net.Socket.prototype.connect = boom;
const dns = require("node:dns");
dns.lookup = boom;
