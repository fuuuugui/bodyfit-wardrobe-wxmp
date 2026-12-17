const config = require('./config.js');

App({
  onLaunch() {
    // 仅在配置了真实云环境ID时初始化云开发，否则纯本地运行
    if (wx.cloud && config.env) {
      wx.cloud.init({
        env: config.env,
        traceUser: true,
      });
    }
  },
  globalData: {
    bodyProfile: null
  }
});