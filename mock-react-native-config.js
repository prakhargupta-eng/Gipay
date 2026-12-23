export default new Proxy({}, {
  get: function(target, name) {
    return "";
  }
});
