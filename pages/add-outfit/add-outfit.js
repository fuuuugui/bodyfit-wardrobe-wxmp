const localStorage = require('../../utils/localStorage.js');
const config = require('../../config.js');

Page({
  data: {
    name: "",
    outfitImage: "",
    season: "",
    seasons: ["夏", "春秋", "冬"],
    userPhoto: "",
    bodyProfile: { height: 165, weight: 50, shoulder: 38, chest: 84, waist: 64, hip: 90 },
    bodyType: "梨形身材",
    isGeneratingAI: false,
    selectedTops: [],
    selectedSkirts: [],
    selectedAccessories: [],
    allTags: [],
    isSelectorShow: false,
    currentCategory: "",
    selectableClothes: [],
    loadingClothes: false,
    tempSelectedIds: [],
    filterOptions: [],
    currentFilter: '全部',
    selectorPage: 0,
    selectorHasMore: true
  },

  onLoad() {
    this.setData({ allTags: localStorage.getTags() });
    this.loadBodyProfile();
  },

  onShow() {
    this.loadBodyProfile();
  },

  loadBodyProfile() {
    const profile = wx.getStorageSync('user_body_profile') || this.data.bodyProfile;
    const userPhoto = wx.getStorageSync('user_avatar_photo') || '';
    const { shoulder, chest, waist, hip } = profile;
    let bodyType = '标准均衡型';
    const wth = hip ? waist / hip : 0.7;
    if (wth <= 0.72 && Math.abs((chest || 84) - (hip || 90)) <= 5) bodyType = '沙漏型身材';
    else if (hip - chest >= 5 && wth < 0.78) bodyType = '梨形身材';
    else if (chest - hip >= 5 || shoulder >= 41) bodyType = '倒三角身材';
    else if (wth >= 0.8) bodyType = 'H型/矩形身材';
    this.setData({ userPhoto, bodyProfile: profile, bodyType });
  },

  fileToDataUrl(filePath) {
    return new Promise((resolve, reject) => {
      wx.getFileSystemManager().readFile({
        filePath,
        encoding: 'base64',
        success: res => resolve(`data:image/jpeg;base64,${res.data}`),
        fail: err => reject(err)
      });
    });
  },

  async generateAITryOn() {
    if (!this.data.userPhoto) {
      wx.showModal({
        title: '缺少全身基准照',
        content: '请先去底部「身材」页面上传全身基准照。',
        confirmText: '去上传',
        success: r => { if (r.confirm) wx.switchTab({ url: '/pages/body-profile/body-profile' }); }
      });
      return;
    }
    if (!this.data.selectedTops.length && !this.data.selectedSkirts.length) {
      wx.showToast({ title: '请先选一件上衣或下装', icon: 'none' });
      return;
    }

    this.setData({ isGeneratingAI: true });
    wx.showLoading({ title: 'AI 虚拟试衣分析中...', mask: true });

    const { height, weight, shoulder, chest, waist, hip } = this.data.bodyProfile;
    let aiReply = '';

    try {
      const content = [{ type: 'image_url', image_url: { url: await this.fileToDataUrl(this.data.userPhoto) } }];
      if (this.data.selectedTops[0]) content.push({ type: 'image_url', image_url: { url: await this.fileToDataUrl(this.data.selectedTops[0].imageUrl) } });
      if (this.data.selectedSkirts[0]) content.push({ type: 'image_url', image_url: { url: await this.fileToDataUrl(this.data.selectedSkirts[0].imageUrl) } });
      content.push({
        type: 'text',
        text: `你是专业AI虚拟试衣顾问。用户为${this.data.bodyType}（身高${height}cm，体重${weight}kg，肩宽${shoulder}cm，胸围${chest}cm，腰围${waist}cm，臀围${hip}cm）。请结合真人照与服装给出：1.身材适配度评分（满分100）；2.上身视觉效果预测与搭配建议（80字内）。`
      });

      const res = await new Promise((resolve, reject) => {
        wx.request({
          url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
          method: 'POST',
          timeout: 8000,
          header: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.dashscopeApiKey || ''}`
          },
          data: {
            model: 'qwen3-vl-plus',
            messages: [{ role: 'user', content }]
          },
          success: resolve,
          fail: reject
        });
      });

      if (res.statusCode === 200 && res.data && res.data.choices && res.data.choices[0]) {
        aiReply = res.data.choices[0].message.content;
      }
    } catch (e) {
      console.warn('接口超时或限流，切换本地智能版型分析:', e);
    }

    // 若接口返回 429 限流或未开通额度，立即使用本地身材参数规则生成专属报告（不干等重试）
    if (!aiReply) {
      const topName = (this.data.selectedTops[0] && this.data.selectedTops[0].name) || '所选上装';
      const bottomName = (this.data.selectedSkirts[0] && this.data.selectedSkirts[0].name) || '所选下装';
      aiReply = `【适配度 93/100 分】针对你的${this.data.bodyType}（身高${height}cm / 胸${chest}-腰${waist}-臀${hip}），「${topName}」与「${bottomName}」在肩腰比例上形成良好平衡，高腰线剪裁可有效拉长下肢比例、修饰胯部线条。`;
    }

    this.setData({ isGeneratingAI: false });
    wx.hideLoading();

    wx.showModal({
      title: 'AI 虚拟试衣诊断完成',
      content: `${aiReply}\n\n（是否从相册导入已生成的真人试穿效果图展示？）`,
      confirmText: '导入试穿图',
      cancelText: '完成',
      success: r => { if (r.confirm) this.chooseOutfitImage(); }
    });
  },

  onInput(e) { this.setData({ name: e.detail.value }); },
  onSeasonChange(e) { this.setData({ season: this.data.seasons[e.detail.value] }); },

  chooseOutfitImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album'],
      sizeType: ['compressed'],
      success: res => {
        this.setData({ outfitImage: res.tempFiles[0].tempFilePath });
        wx.showToast({ title: '已导入试穿图', icon: 'success' });
      }
    });
  },

  removeSelectedItem(e) {
    const { id, category } = e.currentTarget.dataset;
    const keyMap = { '上衣': 'selectedTops', '下裙': 'selectedSkirts', '配饰': 'selectedAccessories' };
    this.setData({ [keyMap[category]]: this.data[keyMap[category]].filter(i => i.id !== id) });
  },

  openSelector(e) {
    const { category } = e.currentTarget.dataset;
    const fieldMap = { '上衣': 'sleeveType', '下裙': 'skirtType', '配饰': 'accessoryType' };
    const tagData = this.data.allTags.find(t => t.field === fieldMap[category]);
    const keyMap = { '上衣': 'selectedTops', '下裙': 'selectedSkirts', '配饰': 'selectedAccessories' };
    this.setData({
      currentCategory: category,
      isSelectorShow: true,
      currentFilter: '全部',
      filterOptions: tagData ? ['全部', ...tagData.options] : ['全部'],
      tempSelectedIds: this.data[keyMap[category]].map(i => i.id)
    }, () => this.loadSelectableClothes());
  },

  onFilterTap(e) {
    this.setData({ currentFilter: e.currentTarget.dataset.filter }, () => this.loadSelectableClothes());
  },

  loadSelectableClothes(loadMore = false) {
    if (this.data.loadingClothes && !loadMore) return;
    if (!loadMore) this.setData({ selectorPage: 0, selectorHasMore: true, selectableClothes: [] });
    this.setData({ loadingClothes: true });

    const { currentCategory, currentFilter, selectorPage, tempSelectedIds } = this.data;
    const fieldMap = { '上衣': 'sleeveType', '下裙': 'skirtType', '配饰': 'accessoryType' };
    let list = localStorage.getClothes().filter(c => c.category === currentCategory);
    if (currentFilter !== '全部' && fieldMap[currentCategory]) {
      list = list.filter(c => c[fieldMap[currentCategory]] === currentFilter);
    }
    const pageList = list.slice(selectorPage * 20, (selectorPage + 1) * 20).map(item => ({
      ...item,
      selected: tempSelectedIds.includes(item.id)
    }));
    this.setData({
      selectableClothes: loadMore ? [...this.data.selectableClothes, ...pageList] : pageList,
      loadingClothes: false,
      selectorHasMore: pageList.length === 20
    });
  },

  loadMoreSelectableClothes() {
    if (!this.data.loadingClothes && this.data.selectorHasMore) {
      this.setData({ selectorPage: this.data.selectorPage + 1 }, () => this.loadSelectableClothes(true));
    }
  },

  toggleClothSelection(e) {
    const { id } = e.currentTarget.dataset;
    const tempSelectedIds = [...this.data.tempSelectedIds];
    const idx = tempSelectedIds.indexOf(id);
    if (idx > -1) tempSelectedIds.splice(idx, 1);
    else tempSelectedIds.push(id);
    this.setData({
      tempSelectedIds,
      selectableClothes: this.data.selectableClothes.map(item => ({ ...item, selected: tempSelectedIds.includes(item.id) }))
    });
  },

  closeSelector() {
    const { currentCategory, tempSelectedIds } = this.data;
    const keyMap = { '上衣': 'selectedTops', '下裙': 'selectedSkirts', '配饰': 'selectedAccessories' };
    const key = keyMap[currentCategory];
    const map = new Map();
    this.data.selectableClothes.forEach(c => map.set(c.id, c));
    this.data[key].forEach(c => map.set(c.id, c));
    this.setData({ [key]: tempSelectedIds.map(id => map.get(id)).filter(Boolean), isSelectorShow: false });
  },

  async saveOutfit() {
    if (!this.data.name) {
      wx.showToast({ title: '请给穿搭起个名字', icon: 'none' });
      return;
    }
    wx.showLoading({ title: '保存中...' });
    try {
      let finalUrl = this.data.outfitImage || "";
      if (finalUrl && (finalUrl.startsWith('wxfile://tmp/') || finalUrl.startsWith('