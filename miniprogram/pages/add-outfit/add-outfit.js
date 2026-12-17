const localStorage = require('../../utils/localStorage.js');
const config = require('../../config.js');

const DASHSCOPE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';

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
    if (wth <= 0.72 && Math.abs((chest || 84) - (hip || 90)) <= 5) {
      bodyType = '沙漏型身材';
    } else if (hip - chest >= 5 && wth < 0.78) {
      bodyType = '梨形身材';
    } else if (chest - hip >= 5 || shoulder >= 41) {
      bodyType = '倒三角身材';
    } else if (wth >= 0.8) {
      bodyType = 'H型/矩形身材';
    }
    this.setData({ userPhoto, bodyProfile: profile, bodyType });
  },

  fileToDataUrl(filePath) {
    return new Promise((resolve, reject) => {
      if (!filePath) {
        reject(new Error('图片路径为空'));
        return;
      }
      // 网络图片直接返回链接，避免读取本地文件系统失败
      if (/^https?:\/\//i.test(filePath) && !filePath.startsWith('http://tmp/') && !filePath.startsWith('http://usr/')) {
        resolve(filePath);
        return;
      }
      wx.getFileSystemManager().readFile({
        filePath,
        encoding: 'base64',
        success: res => resolve(`data:image/jpeg;base64,${res.data}`),
        fail: err => reject(err)
      });
    });
  },

  requestDashScope(apiKey, payload, timeout = 8000) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: DASHSCOPE_URL,
        method: 'POST',
        timeout,
        header: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        data: payload,
        success: resolve,
        fail: reject
      });
    });
  },

  extractMessageContent(res) {
    if (!res || res.statusCode !== 200 || !res.data || !res.data.choices || !res.data.choices[0]) {
      return '';
    }
    const content = res.data.choices[0].message && res.data.choices[0].message.content;
    if (typeof content === 'string') {
      return content.trim();
    }
    if (Array.isArray(content)) {
      return content.map(part => (part && part.text ? part.text : '')).join('').trim();
    }
    return '';
  },

  formatClothSummary(items, fallbackLabel) {
    if (!items || !items.length) return `未选${fallbackLabel}`;
    return items.map(item => {
      const attrs = [item.sleeveType, item.collarType, item.skirtType, item.accessoryType, item.season]
        .filter(Boolean)
        .join('/');
      return attrs ? `${item.name || fallbackLabel}(${attrs})` : (item.name || fallbackLabel);
    }).join('、');
  },

  buildLocalDiagnosis() {
    const { bodyProfile, bodyType, selectedTops, selectedSkirts, selectedAccessories } = this.data;
    const { height = 165, weight = 50, shoulder = 38, chest = 84, waist = 64, hip = 90 } = bodyProfile || {};
    const topName = (selectedTops[0] && selectedTops[0].name) || '上装';
    const bottomName = (selectedSkirts[0] && selectedSkirts[0].name) || '下装';
    const hasTop = selectedTops.length > 0;
    const hasBottom = selectedSkirts.length > 0;
    const hasAcc = selectedAccessories.length > 0;

    const wth = hip ? +(waist / hip).toFixed(2) : 0.72;
    const comboText = hasTop && hasBottom
      ? `「${topName}」配「${bottomName}」`
      : hasTop ? `「${topName}」` : `「${bottomName}」`;

    let score = 88;
    if (hasTop && hasBottom) score += 4;
    if (hasAcc) score += 2;
    if (wth <= 0.75) score += 2;

    const adviceMap = {
      '梨形身材': `腰臀比${wth}，${comboText}可突出上半身轻盈感，建议高腰线剪裁修饰胯宽、拉长腿部比例。`,
      '沙漏型身材': `腰臀比${wth}曲线出众，${comboText}能自然贴合肩腰臀比例，收腰穿法更显利落高级。`,
      '倒三角身材': `肩宽${shoulder}cm线条立体，${comboText}建议柔化肩颈量感，下装增加垂坠廓形以平衡上下比例。`,
      'H型/矩形身材': `三围${chest}-${waist}-${hip}cm线条匀称，${comboText}搭配明晰高腰线或腰带可迅速塑造黄金比例。`,
      '标准均衡型': `身高${height}cm/${weight}kg比例均衡，${comboText}上身和谐度高，适当露出脚踝或锁骨更显轻盈。`
    };

    const finalScore = Math.min(98, Math.max(82, score));
    const detail = adviceMap[bodyType] || adviceMap['标准均衡型'];
    return `【适配度 ${finalScore}/100 分】针对你的${bodyType}，${detail}`;
  },

  async generateAITryOn() {
    if (this.data.isGeneratingAI) return;

    if (!this.data.userPhoto) {
      wx.showModal({
        title: '缺少全身基准照',
        content: '请先去底部「身材」页面上传全身基准照。',
        confirmText: '去上传',
        success: r => {
          if (r.confirm) wx.switchTab({ url: '/pages/body-profile/body-profile' });
        }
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
    const apiKey = (config && config.dashscopeApiKey ? String(config.dashscopeApiKey) : '').trim();
    const hasValidKey = Boolean(apiKey && apiKey !== '密钥' && !apiKey.startsWith('YOUR_'));

    const topSummary = this.formatClothSummary(this.data.selectedTops, '上装');
    const bottomSummary = this.formatClothSummary(this.data.selectedSkirts, '下装');
    const accSummary = this.formatClothSummary(this.data.selectedAccessories, '配饰');

    let aiReply = '';
    let sourceLabel = '本地身材规则引擎';

    try {
      if (hasValidKey) {
        let shouldDowngradeToText = false;

        // 第一优先级：通义千问视觉模型 qwen-vl-plus（timeout: 8000ms）
        try {
          const content = [];
          const userPhotoUrl = await this.fileToDataUrl(this.data.userPhoto);
          content.push({ type: 'image_url', image_url: { url: userPhotoUrl } });

          if (this.data.selectedTops[0] && this.data.selectedTops[0].imageUrl) {
            try {
              const topUrl = await this.fileToDataUrl(this.data.selectedTops[0].imageUrl);
              content.push({ type: 'image_url', image_url: { url: topUrl } });
            } catch (imgErr) {
              console.warn('上装图片转Base64失败，跳过该图:', imgErr);
            }
          }

          if (this.data.selectedSkirts[0] && this.data.selectedSkirts[0].imageUrl) {
            try {
              const skirtUrl = await this.fileToDataUrl(this.data.selectedSkirts[0].imageUrl);
              content.push({ type: 'image_url', image_url: { url: skirtUrl } });
            } catch (imgErr) {
              console.warn('下装图片转Base64失败，跳过该图:', imgErr);
            }
          }

          content.push({
            type: 'text',
            text: `你是专业AI虚拟试衣顾问。用户为${this.data.bodyType}（身高${height}cm，体重${weight}kg，肩宽${shoulder}cm，胸围${chest}cm，腰围${waist}cm，臀围${hip}cm），所选单品：上装[${topSummary}]，下装[${bottomSummary}]。请结合真人照与服装给出：1.身材适配度评分（满分100）；2.上身比例诊断与搭配建议（80字内，简洁直接）。`
          });

          const vlRes = await this.requestDashScope(apiKey, {
            model: 'qwen-vl-plus',
            messages: [{ role: 'user', content }]
          }, 8000);

          aiReply = this.extractMessageContent(vlRes);
          if (aiReply) {
            sourceLabel = '通义千问视觉模型 (qwen-vl-plus)';
          } else {
            // 非 200（如 403 未开通 / 429 限流）或空响应时自动降级到 qwen-plus
            console.warn('qwen-vl-plus 返回异常状态，自动降级至 qwen-plus:', vlRes.statusCode, vlRes.data);
            shouldDowngradeToText = true;
          }
        } catch (vlErr) {
          // 读取图片失败可尝试降级文本模型；若为网络超时/断网则直接走本地引擎防止卡死
          const errMsg = (vlErr && vlErr.errMsg) || '';
          if (errMsg.includes('request:fail')) {
            console.warn('网络异常或请求超时，直接切换本地身材比例引擎:', vlErr);
            shouldDowngradeToText = false;
          } else {
            console.warn('视觉模型预处理异常，尝试降级至 qwen-plus:', vlErr);
            shouldDowngradeToText = true;
          }
        }

        // 第二优先级：降级至百炼通用文本模型 qwen-plus
        if (!aiReply && shouldDowngradeToText) {
          try {
            const textPrompt = `你是专业身材穿搭顾问。用户体型：${this.data.bodyType}，三围及身材数据：身高${height}cm、体重${weight}kg、肩宽${shoulder}cm、胸围${chest}cm、腰围${waist}cm、臀围${hip}cm。已选衣物标签：上装[${topSummary}]，下装[${bottomSummary}]，配饰[${accSummary}]。请输出80字以内的身材适配度评分（满分100）与上身比例诊断。`;
            const textRes = await this.requestDashScope(apiKey, {
              model: 'qwen-plus',
              messages: [{ role: 'user', content: textPrompt }]
            }, 6000);

            aiReply = this.extractMessageContent(textRes);
            if (aiReply) {
              sourceLabel = '通义千问文本模型 (qwen-plus)';
            } else {
              console.warn('qwen-plus 返回异常状态，切换本地身材比例引擎:', textRes.statusCode, textRes.data);
            }
          } catch (textErr) {
            console.warn('qwen-plus 请求失败，切换本地身材比例引擎:', textErr);
          }
        }
      }
    } catch (unexpectedErr) {
      console.warn('AI 虚拟试衣分析异常，使用本地引擎兜底:', unexpectedErr);
    } finally {
      // 第三优先级：本地身材比例规则引擎兜底，确保必定关闭 Loading 并展示结果
      if (!aiReply) {
        aiReply = this.buildLocalDiagnosis();
        sourceLabel = '本地身材比例引擎';
      }
      this.setData({ isGeneratingAI: false });
      wx.hideLoading();
    }

    wx.showModal({
      title: 'AI 虚拟试衣诊断完成',
      content: `${aiReply}\n\n分析引擎：${sourceLabel}\n（点击「导入试穿图」可从相册选择效果图展示）`,
      confirmText: '导入试穿图',
      cancelText: '完成',
      success: r => {
        if (r.confirm) this.chooseOutfitImage();
      }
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
        const tempPath = res.tempFiles && res.tempFiles[0] && res.tempFiles[0].tempFilePath;
        if (tempPath) {
          this.setData({ outfitImage: tempPath });
          wx.showToast({ title: '已导入试穿图', icon: 'success' });
        }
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
      if (finalUrl && (finalUrl.startsWith('wxfile://tmp/') || finalUrl.startsWith('http://tmp/'))) {
        finalUrl = await new Promise((resolve, reject) => {
          wx.getFileSystemManager().saveFile({
            tempFilePath: finalUrl,
            success: res => resolve(res.savedFilePath),
            fail: reject
          });
        });
      }

      let fallbackImageUrl = "";
      if (this.data.selectedSkirts.length > 0) {
        fallbackImageUrl = this.data.selectedSkirts[0].imageUrl;
      } else if (this.data.selectedTops.length > 0) {
        fallbackImageUrl = this.data.selectedTops[0].imageUrl;
      } else if (this.data.selectedAccessories.length > 0) {
        fallbackImageUrl = this.data.selectedAccessories[0].imageUrl;
      }

      const clothesIds = [
        ...this.data.selectedTops.map(i => i.id),
        ...this.data.selectedSkirts.map(i => i.id),
        ...this.data.selectedAccessories.map(i => i.id)
      ];

      localStorage.addOutfit({
        name: this.data.name,
        outfitImageUrl: finalUrl,
        fallbackImageUrl,
        clothesIds,
        season: this.data.season,
        createdAt: Date.now()
      });

      wx.hideLoading();
      wx.showToast({ title: '保存成功' });
      setTimeout(() => wx.navigateBack(), 1200);
    } catch (err) {
      wx.hideLoading();
      console.error('保存穿搭失败:', err);
      wx.showToast({ title: '保存失败，请重试', icon: 'none' });
    }
  }
});
