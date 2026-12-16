const STORAGE_KEY = 'user_body_profile';
const PHOTO_STORAGE_KEY = 'user_avatar_photo';

Page({
  data: {
    userPhoto: '',
    form: {
      height: 165,
      weight: 50,
      shoulder: 38,
      chest: 84,
      waist: 64,
      hip: 90
    },
    bmi: '18.4',
    bodyType: '梨形身材',
    stylingAdvice: '上窄下宽，适合通过泡泡袖、一字领或亮色上装增加上半身量感，下装推荐高腰A字裙或直筒阔腿裤。',
    shoulderPx: 130,
    waistPx: 95,
    hipPx: 140,
    legPx: 130
  },

  onLoad() {
    const saved = wx.getStorageSync(STORAGE_KEY);
    const savedPhoto = wx.getStorageSync(PHOTO_STORAGE_KEY);
    this.setData({
      userPhoto: savedPhoto || '',
      form: saved || this.data.form
    }, () => {
      this.calculateBodyModel();
    });
  },

  chooseUserPhoto() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const tempPath = res.tempFiles[0].tempFilePath;
        wx.getFileSystemManager().saveFile({
          tempFilePath: tempPath,
          success: (saveRes) => {
            this.setData({ userPhoto: saveRes.savedFilePath });
            wx.setStorageSync(PHOTO_STORAGE_KEY, saveRes.savedFilePath);
            wx.showToast({ title: '基准照已保存', icon: 'success' });
          },
          fail: () => {
            this.setData({ userPhoto: tempPath });
            wx.setStorageSync(PHOTO_STORAGE_KEY, tempPath);
          }
        });
      }
    });
  },

  onInputChange(e) {
    const field = e.currentTarget.dataset.field;
    const val = parseFloat(e.detail.value) || 0;
    this.setData({
      [`form.${field}`]: val
    }, () => {
      this.calculateBodyModel();
    });
  },

  calculateBodyModel() {
    const { height, weight, shoulder, chest, waist, hip } = this.data.form;
    const hMeter = (height || 165) / 100;
    const bmiVal = weight && hMeter ? (weight / (hMeter * hMeter)).toFixed(1) : '--';

    let bodyType = '标准均衡型';
    let stylingAdvice = '身材比例非常匀称，几乎能驾驭各类基础款与修身剪裁，重点突出腰线即可。';

    const waistToHip = hip ? waist / hip : 0.7;
    const bustToHipDiff = (chest || 84) - (hip || 90);

    if (waistToHip <= 0.72 && Math.abs(bustToHipDiff) <= 5) {
      bodyType = '沙漏型身材';
      stylingAdvice = '胸臀丰满且腰线纤细，适合收腰连衣裙、针织修身上衣和高腰下装，避免过于宽松遮盖曲线的廓形。';
    } else if (hip - chest >= 5 && waistToHip < 0.78) {
      bodyType = '梨形身材';
      stylingAdvice = '肩窄腰细、胯部相对丰满，建议上装选择垫肩、叠穿或亮色系拉宽肩线，下装选高腰A字长裙或垂感阔腿裤。';
    } else if (chest - hip >= 5 || shoulder >= 41) {
      bodyType = '倒三角身材';
      stylingAdvice = '肩部或上半身线条较明显，上装适合V领、大圆领或落肩简约款弱化肩宽，下装可用伞裙、工装裤平衡上下比例。';
    } else if (waistToHip >= 0.8) {
      bodyType = 'H型 / 矩形身材';
      stylingAdvice = '肩、腰、臀宽度接近，线条利落，适合利用腰带、短款上衣+高腰裤人为打造黄金腰臀比。';
    }

    const clamp = (num, min, max) => Math.max(min, Math.min(max, num));
    const shoulderPx = clamp(Math.round((shoulder || 38) * 3.4), 100, 180);
    const waistPx = clamp(Math.round((waist || 64) * 1.5), 75, 160);
    const hipPx = clamp(Math.round((hip || 90) * 1.55), 100, 185);
    const legPx = clamp(Math.round(((height || 165) - 100) * 2.0), 100, 170);

    this.setData({
      bmi: bmiVal,
      bodyType,
      stylingAdvice,
      shoulderPx,
      waistPx,
      hipPx,
      legPx
    });
  },

  saveProfile() {
    wx.setStorageSync(STORAGE_KEY, this.data.form);
    wx.setStorageSync(PHOTO_STORAGE_KEY, this.data.userPhoto);
    const app = getApp();
    if (app && app.globalData) {
      app.globalData.bodyProfile = {
        ...this.data.form,
        bodyType: this.data.bodyType,
        userPhoto: this.data.userPhoto
      };
    }
    wx.showToast({
      title: '身材档案已保存',
      icon: 'success'
    });
  }
});