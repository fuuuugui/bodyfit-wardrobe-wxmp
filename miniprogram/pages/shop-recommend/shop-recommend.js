const localStorage = require('../../utils/localStorage.js');

const DEFAULT_BODY_PROFILE = {
  height: 165,
  weight: 50,
  shoulder: 38,
  chest: 84,
  waist: 64,
  hip: 90
};

const SEASONS = ['春季', '夏季', '秋季', '冬季'];
const CATEGORY_FILTERS = ['全部', '上装', '下装', '外套', '配饰'];

// 体型选款策略库
const BODY_STRATEGIES = {
  '梨形身材': '上窄下宽，优先选择短款/亮色/泡泡袖上衣拉宽肩线，搭配高腰A字裙或垂感阔腿裤修饰胯部比例。',
  '沙漏型身材': '腰细比例匀称，优先选择收腰剪裁、修身针织及高腰单品突出腰臀曲线，避免过于宽大直筒的版型。',
  '倒三角身材': '肩线较宽，上装优选V领/大方领/落肩柔化肩部，下装推荐伞裙、百褶裙或阔腿工装裤平衡视觉重心。',
  'H型/矩形身材': '肩腰臀宽度相近，适合用腰带、短款上衣+高腰下装或叠穿层次感，人为塑造清晰腰线。',
  '标准均衡型': '身材比例均衡，驾驭度高，建议通过材质质感、层次叠穿与色彩呼应提升整体高级感。'
};

// 季节 + 体型专属单品推荐库
const RECOMMEND_CATALOG = {
  '冬季': {
    '梨形身材': [
      {
        id: 'w-pear-1',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰加绒垂感直筒阔腿裤',
        fitTags: ['梨形身材优选', '遮胯显腿直', '高腰拉比例'],
        baseReason: '高腰设计与重磅垂感面料自然弱化胯宽和大腿线条，冬季内搭打底裤也不显臃肿。',
        priceRange: '¥159 - ¥269',
        keywordCore: '冬季高腰显瘦垂感阔腿裤 加绒 梨形身材',
        baseScore: 98
      },
      {
        id: 'w-pear-2',
        category: '外套',
        wardrobeCat: '上衣',
        name: '短款廓形立领羊羔毛/羽绒外套',
        fitTags: ['短款提腰线', '上宽下窄', '保暖显高'],
        baseReason: '衣长卡在腰胯上方，增加上半身量感并优化三七分比例，完美平衡梨形身材下盘视觉。',
        priceRange: '¥269 - ¥499',
        keywordCore: '冬季短款立领羽绒服 小个子梨形身材 显高',
        baseScore: 96
      },
      {
        id: 'w-pear-3',
        category: '上装',
        wardrobeCat: '上衣',
        name: '浅色绞花半高领短款羊绒针织衫',
        fitTags: ['视觉提亮上半身', '软糯保暖', '百搭内搭'],
        baseReason: '米白/燕麦等亮色系与立体绞花纹理能将视觉焦点上移，单穿或作外套内搭都十分出彩。',
        priceRange: '¥139 - ¥249',
        keywordCore: '冬季短款绞花针织毛衣 浅色显瘦内搭',
        baseScore: 93
      },
      {
        id: 'w-pear-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '焦糖色宽版羊绒围巾',
        fitTags: ['视觉焦点上移', '秋冬氛围感', '显脸小'],
        baseReason: '在颈肩处增加柔和体积感，进一步优化肩胯比例，同时为深色冬装注入温暖高级感。',
        priceRange: '¥79 - ¥159',
        keywordCore: '冬季纯色仿羊绒围巾 宽版百搭保暖',
        baseScore: 90
      }
    ],
    '沙漏型身材': [
      {
        id: 'w-hg-1',
        category: '外套',
        wardrobeCat: '上衣',
        name: '系带收腰双面呢长款大衣',
        fitTags: ['沙漏型本命', 'X型收腰', '气场显瘦'],
        baseReason: '自带腰带设计精准勾勒纤细腰线，避免直筒大衣埋没身材曲线，通勤约会皆高级。',
        priceRange: '¥399 - ¥699',
        keywordCore: '冬季收腰系带羊毛双面呢大衣 显瘦长款',
        baseScore: 98
      },
      {
        id: 'w-hg-2',
        category: '上装',
        wardrobeCat: '上衣',
        name: '修身坑条V领打底针织衫',
        fitTags: ['贴合曲线', '显锁骨', '万能内搭'],
        baseReason: '细腻竖坑条弹力针织自然贴合身形，V领延伸颈部线条，叠穿大衣利落不臃肿。',
        priceRange: '¥89 - ¥169',
        keywordCore: '冬季修身V领坑条针织打底衫 显身材',
        baseScore: 95
      },
      {
        id: 'w-hg-3',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰微喇加绒牛仔长裤',
        fitTags: ['凸显腰臀比', '视觉拉长小腿', '复古时髦'],
        baseReason: '贴合臀腿曲线并在膝下微喇散开，充分放大沙漏型身材的黄金比例优势。',
        priceRange: '¥149 - ¥239',
        keywordCore: '冬季加绒高腰微喇牛仔裤 显腿长显身材',
        baseScore: 94
      },
      {
        id: 'w-hg-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '复古金属扣真皮细腰带',
        fitTags: ['强化腰线', '精致点睛', '大衣伴侣'],
        baseReason: '系在针织裙或厚外套外侧，瞬间收束腰身、提升整体穿搭精致度。',
        priceRange: '¥59 - ¥129',
        keywordCore: '复古金属扣细腰带 女 配大衣连衣裙',
        baseScore: 91
      }
    ],
    '倒三角身材': [
      {
        id: 'w-inv-1',
        category: '下装',
        wardrobeCat: '下裙',
        name: '毛呢高腰大摆A字伞裙',
        fitTags: ['平衡肩宽', '厚实垂坠', '法式优雅'],
        baseReason: '挺括毛呢材质撑起下半身柔和量感，与肩部线条形成优雅呼应，冬季配长靴极显气质。',
        priceRange: '¥159 - ¥269',
        keywordCore: '冬季毛呢高腰A字大摆半身长裙 显瘦',
        baseScore: 97
      },
      {
        id: 'w-inv-2',
        category: '外套',
        wardrobeCat: '上衣',
        name: '落肩插肩袖宽松毛呢大衣',
        fitTags: ['弱化肩线', '包容度高', '慵懒高级'],
        baseReason: '无明显肩缝的插肩袖剪裁自然柔化宽肩轮廓，避免垫肩或硬挺正肩带来的壮实感。',
        priceRange: '¥369 - ¥599',
        keywordCore: '冬季插肩袖落肩宽松毛呢大衣 显肩窄',
        baseScore: 96
      },
      {
        id: 'w-inv-3',
        category: '上装',
        wardrobeCat: '上衣',
        name: '深色大V领羊绒软糯毛衣',
        fitTags: ['纵向拉长颈部', '显肩窄', '简约百搭'],
        baseReason: '大V领配合收缩色系有效切割上半身横向宽度，让肩颈看起来更加纤细修长。',
        priceRange: '¥149 - ¥259',
        keywordCore: '冬季大V领宽松针织毛衣 显瘦显肩窄',
        baseScore: 94
      },
      {
        id: 'w-inv-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '垂坠感长款Y字毛衣链',
        fitTags: ['纵向视觉引导', '精致叠搭', '弱化肩宽'],
        baseReason: '纵向延伸线条能够分散肩部注意力，为冬季素色针织衫增添轻盈层次。',
        priceRange: '¥49 - ¥119',
        keywordCore: '简约长款Y字毛衣链 秋冬配毛衣',
        baseScore: 89
      }
    ],
    'H型/矩形身材': [
      {
        id: 'w-h-1',
        category: '外套',
        wardrobeCat: '上衣',
        name: '抽绳收腰短款面包羽绒服',
        fitTags: ['人为造腰线', '显高显瘦', '防风保暖'],
        baseReason: '下摆可调节抽绳搭配高腰下装，轻松打破直线型轮廓，穿出利落黄金比例。',
        priceRange: '¥299 - ¥529',
        keywordCore: '冬季短款抽绳收腰面包羽绒服 显高显比例',
        baseScore: 97
      },
      {
        id: 'w-h-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰百褶灯芯绒A字半身裙',
        fitTags: ['增加臀胯曲线', '复古温暖', '层次感强'],
        baseReason: '立体褶皱与肌理感灯芯绒为下半身注入柔和弧度，打造轻盈腰臀差。',
        priceRange: '¥129 - ¥219',
        keywordCore: '冬季高腰灯芯绒百褶A字半身裙 复古显瘦',
        baseScore: 95
      },
      {
        id: 'w-h-3',
        category: '上装',
        wardrobeCat: '上衣',
        name: '荷叶边/褶皱设计感针织衫',
        fitTags: ['丰富身形层次', '温柔减龄', '拒绝单调'],
        baseReason: '胸前或袖口的立体褶皱设计弱化直线感，叠穿背心或大衣都更有造型看点。',
        priceRange: '¥119 - ¥199',
        keywordCore: '秋冬设计感收腰针织衫 立体褶皱打底',
        baseScore: 92
      },
      {
        id: 'w-h-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '立体菱格斜挎腋下包',
        fitTags: ['标记高腰线', '提升精致度', '日常百搭'],
        baseReason: '将包身调节至腰线偏上位置，天然充当视觉分割点，优化全身比例。',
        priceRange: '¥129 - ¥269',
        keywordCore: '秋冬复古菱格腋下包 斜挎小众百搭',
        baseScore: 90
      }
    ],
    '标准均衡型': [
      {
        id: 'w-std-1',
        category: '外套',
        wardrobeCat: '上衣',
        name: '经典H版型羊毛双面呢大衣',
        fitTags: ['质感升级', '经典耐穿', '极简高级'],
        baseReason: '利落流畅的剪裁不挑内搭，轻松提升冬季整体衣橱的质感与通勤气场。',
        priceRange: '¥399 - ¥699',
        keywordCore: '冬季经典H版型双面呢羊毛大衣 极简高级',
        baseScore: 96
      },
      {
        id: 'w-std-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰重磅垂感西装阔腿裤',
        fitTags: ['四季百搭', '走路带风', '修饰腿型'],
        baseReason: '衣橱利用率极高的万能下装，搭配毛衣、卫衣或大衣都能穿出松弛高级感。',
        priceRange: '¥149 - ¥249',
        keywordCore: '冬季加厚高腰垂感西装阔腿裤 显腿长',
        baseScore: 95
      },
      {
        id: 'w-std-3',
        category: '上装',
        wardrobeCat: '上衣',
        name: '半拉链学院风粗针羊绒毛衣',
        fitTags: ['叠穿神器', '领型可变', '温暖有型'],
        baseReason: '拉链可调成V领或高领，内搭白T露边立刻穿出层次感，单穿保暖又时髦。',
        priceRange: '¥159 - ¥279',
        keywordCore: '冬季半拉链翻领粗针毛衣 叠穿慵懒风',
        baseScore: 93
      },
      {
        id: 'w-std-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '羊绒格纹保暖大披肩围巾',
        fitTags: ['一巾多用', '点亮冬装', '氛围拉满'],
        baseReason: '轻松打破纯色大衣的沉闷感，既可做围巾也可在室内作披肩，实用度满分。',
        priceRange: '¥79 - ¥159',
        keywordCore: '冬季复古格纹仿羊绒大围巾披肩 百搭',
        baseScore: 90
      }
    ]
  },
  '春季': {
    '梨形身材': [
      {
        id: 'sp-pear-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '法式方领微泡泡袖短款衬衫',
        fitTags: ['梨形身材优选', '修饰肩线', '春日氛围'],
        baseReason: '微微蓬起的袖型自然拓宽肩部视觉，短款衣长抬高腰线，轻松穿出春日轻盈感。',
        priceRange: '¥99 - ¥179',
        keywordCore: '春季法式方领泡泡袖短款衬衫 梨形身材显瘦',
        baseScore: 97
      },
      {
        id: 'sp-pear-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰A字垂感牛仔半身长裙',
        fitTags: ['遮胯藏肉', '挺括有型', '四季实穿'],
        baseReason: '经典A字廓形对胯部和大腿极度友好，搭配针织开衫或短衬衫都非常显瘦。',
        priceRange: '¥129 - ¥219',
        keywordCore: '春季高腰A字牛仔半身长裙 梨形身材遮胯',
        baseScore: 96
      },
      {
        id: 'sp-pear-3',
        category: '外套',
        wardrobeCat: '上衣',
        name: '小香风短款粗花呢西装外套',
        fitTags: ['利落提腰线', '精致垫肩', '通勤约会'],
        baseReason: '微垫肩+短款版型精准优化上窄下宽比例，春季早晚温差大时实穿又显贵。',
        priceRange: '¥199 - ¥349',
        keywordCore: '春季短款小香风粗花呢外套 显高显气质',
        baseScore: 94
      },
      {
        id: 'sp-pear-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '真丝印花小方巾丝巾',
        fitTags: ['聚焦上半身', '法式优雅', '多系法'],
        baseReason: '系在颈间或包包手柄上，轻松将视觉重心上移，为春季基础款注入灵动色彩。',
        priceRange: '¥49 - ¥119',
        keywordCore: '春季法式印花真丝小方巾 颈饰丝巾',
        baseScore: 90
      }
    ],
    '沙漏型身材': [
      {
        id: 'sp-hg-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '法式茶歇V领收腰碎花衬衫',
        fitTags: ['凸显曲线', '春日浪漫', '显瘦锁骨'],
        baseReason: 'V领与腰部收褶剪裁贴合沙漏型身材优势，轻松穿出温柔明媚的春日法式风情。',
        priceRange: '¥109 - ¥189',
        keywordCore: '春季法式V领收腰衬衫 显身材气质',
        baseScore: 97
      },
      {
        id: 'sp-hg-2',
        category: '外套',
        wardrobeCat: '上衣',
        name: '系带收腰经典卡其色风衣',
        fitTags: ['X型收腰', '春日必备', '高级质感'],
        baseReason: '轻盈垂顺面料配合腰带系法，走路带风的同时完整保留纤细腰线。',
        priceRange: '¥269 - ¥459',
        keywordCore: '春季收腰系带长款风衣 显瘦垂感',
        baseScore: 96
      },
      {
        id: 'sp-hg-3',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰开叉包臀鱼尾半身裙',
        fitTags: ['勾勒腰臀比', '灵动优雅', '拉长腿线'],
        baseReason: '贴合臀线并在下摆自然散开，兼顾步履舒适度与曲线美感。',
        priceRange: '¥119 - ¥199',
        keywordCore: '春季高腰鱼尾半身裙 显身材开叉长裙',
        baseScore: 94
      },
      {
        id: 'sp-hg-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '极简锁骨珍珠细项链',
        fitTags: ['点亮V领', '温柔精致', '百搭耐看'],
        baseReason: '恰好落在锁骨窝位置，与春季V领、方领上装相得益彰。',
        priceRange: '¥59 - ¥139',
        keywordCore: '极简淡水珍珠锁骨链 温柔小众项链',
        baseScore: 91
      }
    ],
    '倒三角身材': [
      {
        id: 'sp-inv-1',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰压褶垂感伞裙',
        fitTags: ['平衡肩宽', '飘逸显瘦', '百搭实穿'],
        baseReason: '丰盈的裙摆量感自然平衡上半身线条，春日微风下更显轻盈灵动。',
        priceRange: '¥129 - ¥219',
        keywordCore: '春季高腰百褶伞裙 半身长裙 显瘦',
        baseScore: 97
      },
      {
        id: 'sp-inv-2',
        category: '上装',
        wardrobeCat: '上衣',
        name: 'V领落肩软糯薄款针织开衫',
        fitTags: ['柔化肩线', '早春叠穿', '显瘦显窄'],
        baseReason: '落肩剪裁搭配大V领口，有效弱化肩部硬朗感，单穿或当防晒空调衫都很实用。',
        priceRange: '¥99 - ¥179',
        keywordCore: '春季V领落肩薄款针织开衫 显肩窄',
        baseScore: 95
      },
      {
        id: 'sp-inv-3',
        category: '外套',
        wardrobeCat: '上衣',
        name: '插肩袖轻盈垂感长风衣',
        fitTags: ['无肩缝更显窄', '潇洒利落', '春日刚需'],
        baseReason: '插肩袖设计顺滑贴合肩部曲线，敞开穿形成纵向显瘦通道。',
        priceRange: '¥249 - ¥429',
        keywordCore: '春季插肩袖垂感风衣 宽松显瘦',
        baseScore: 94
      },
      {
        id: 'sp-inv-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '轻复古牛皮托特单肩包',
        fitTags: ['平衡视觉重心', '大容量通勤', '质感百搭'],
        baseReason: '垂落在腰胯侧方的包身可柔和增加下半身量感，兼顾颜值与实用性。',
        priceRange: '¥159 - ¥299',
        keywordCore: '春季复古软皮托特包 通勤大容量单肩',
        baseScore: 89
      }
    ],
    'H型/矩形身材': [
      {
        id: 'sp-h-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '短款针织马甲+衬衫叠穿组合',
        fitTags: ['塑造层次感', '清晰腰线', '学院减龄'],
        baseReason: '利用短款马甲在下摆处划出利落高腰线，告别直筒平淡感。',
        priceRange: '¥119 - ¥199',
        keywordCore: '春季短款针织马甲背心 叠穿衬衫显比例',
        baseScore: 96
      },
      {
        id: 'sp-h-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰花苞腰带休闲西装裤',
        fitTags: ['打造腰臀差', '干练时髦', '显腿长'],
        baseReason: '花苞腰头配合系带收紧腰围，自然撑起胯部微弧度，优化H型直线比例。',
        priceRange: '¥139 - ¥229',
        keywordCore: '春季高腰花苞系带西装裤 显腰细显腿长',
        baseScore: 95
      },
      {
        id: 'sp-h-3',
        category: '外套',
        wardrobeCat: '上衣',
        name: '短款收腰牛仔夹克外套',
        fitTags: ['利落显高', '春日百搭', '甜酷皆宜'],
        baseReason: '硬挺牛仔面料撑起立体廓形，短款长度搭配连衣裙或高腰裤都显比例。',
        priceRange: '¥169 - ¥279',
        keywordCore: '春季短款牛仔外套 显高百搭女',
        baseScore: 93
      },
      {
        id: 'sp-h-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '复古编织感真皮腰带',
        fitTags: ['强调高腰点', '细节加分', '四季通用'],
        baseReason: '无论配风衣、衬衫还是高腰裤，都能一键点明腰线位置。',
        priceRange: '¥59 - ¥119',
        keywordCore: '复古百搭真皮腰带 女 装饰配裤子风衣',
        baseScore: 90
      }
    ],
    '标准均衡型': [
      {
        id: 'sp-std-1',
        category: '外套',
        wardrobeCat: '上衣',
        name: '廓形亚麻混纺休闲西装',
        fitTags: ['松弛高级', '早春通勤', '百搭不挑人'],
        baseReason: '轻透气亚麻混纺自带高级肌理，配牛仔裤休闲随性、配半裙知性优雅。',
        priceRange: '¥229 - ¥389',
        keywordCore: '春季亚麻混纺休闲西装外套 宽松高级感',
        baseScore: 96
      },
      {
        id: 'sp-std-2',
        category: '上装',
        wardrobeCat: '上衣',
        name: '法式条纹纯棉长袖T恤',
        fitTags: ['法式经典', '衣橱刚需', '减龄耐看'],
        baseReason: '春季利用率最高的经典单品，单穿清爽、披在肩上做叠穿点缀也很时髦。',
        priceRange: '¥79 - ¥149',
        keywordCore: '春季法式海魂条纹纯棉长袖T恤 宽松百搭',
        baseScore: 94
      },
      {
        id: 'sp-std-3',
        category: '下装',
        wardrobeCat: '下裙',
        name: '浅蓝直筒高腰水洗牛仔裤',
        fitTags: ['修饰腿型', '清爽春日色', '万能下装'],
        baseReason: '浅水洗蓝自带春季清爽呼吸感，与白衬衫、针织衫和西装无缝衔接。',
        priceRange: '¥139 - ¥229',
        keywordCore: '春季浅蓝色高腰直筒水洗牛仔裤 显腿直',
        baseScore: 94
      },
      {
        id: 'sp-std-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '法式复古腋下法棍包',
        fitTags: ['轻盈时髦', '出街吸睛', '百搭造型'],
        baseReason: '轻巧利落的法棍包型为春日轻装穿搭画龙点睛。',
        priceRange: '¥119 - ¥239',
        keywordCore: '法式复古腋下法棍包 小众百搭女包',
        baseScore: 90
      }
    ]
  },
  '夏季': {
    '梨形身材': [
      {
        id: 'su-pear-1',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰冰丝垂感阔腿拖地裤',
        fitTags: ['梨形身材优选', '凉爽防晒', '遮胯显腿长'],
        baseReason: '冰丝垂感面料自带降温体感，流畅裤筒彻底隐藏胯宽与大腿肉肉。',
        priceRange: '¥99 - ¥169',
        keywordCore: '夏季高腰冰丝垂感阔腿裤 梨形身材显瘦',
        baseScore: 98
      },
      {
        id: 'su-pear-2',
        category: '上装',
        wardrobeCat: '上衣',
        name: '法式大方领短款泡泡袖上衣',
        fitTags: ['拉宽肩线', '露出锁骨', '清凉显高'],
        baseReason: '方领+短款剪裁把视觉重点留在纤细上半身，搭配高腰裙裤比例绝佳。',
        priceRange: '¥79 - ¥149',
        keywordCore: '夏季法式方领短款泡泡袖上衣 显瘦梨形',
        baseScore: 96
      },
      {
        id: 'su-pear-3',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰茶歇A字雪纺碎花半裙',
        fitTags: ['轻盈遮胯', '夏日浪漫', '透气不闷'],
        baseReason: '高腰收束+自然散开的A字裙摆，清爽透气又能稳稳修饰梨形下身线条。',
        priceRange: '¥89 - ¥159',
        keywordCore: '夏季高腰A字雪纺半身长裙 遮胯显瘦',
        baseScore: 94
      },
      {
        id: 'su-pear-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '法式草编宽檐防晒遮阳帽',
        fitTags: ['显脸小', '拉高视觉重心', '度假防晒'],
        baseReason: '既能物理防晒，又通过帽檐宽度在视觉上平衡肩胯比例。',
        priceRange: '¥49 - ¥99',
        keywordCore: '夏季法式草编防晒遮阳帽 可折叠显脸小',
        baseScore: 90
      }
    ],
    '沙漏型身材': [
      {
        id: 'su-hg-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '修身正肩U领冰丝针织短袖',
        fitTags: ['沙漏型优选', '勾勒曲线', '显瘦透气'],
        baseReason: '清凉冰丝针织贴合曲线不紧绷，大U领展现优美颈肩线条。',
        priceRange: '¥69 - ¥129',
        keywordCore: '夏季修身U领冰丝针织短袖T恤 显身材',
        baseScore: 97
      },
      {
        id: 'su-hg-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰微开叉醋酸缎面半身裙',
        fitTags: ['垂坠贴合', '高级光泽', '清凉显气质'],
        baseReason: '斜裁缎面顺滑贴合腰臀曲线，走动间微露小腿线条，优雅又高级。',
        priceRange: '¥119 - ¥219',
        keywordCore: '夏季醋酸缎面高腰鱼尾半身裙 显身材',
        baseScore: 96
      },
      {
        id: 'su-hg-3',
        category: '外套',
        wardrobeCat: '上衣',
        name: '短款收腰轻薄冰丝防晒开衫',
        fitTags: ['防晒不遮腰线', '空调房必备', '轻盈百搭'],
        baseReason: '短款系扣/系带版型完美保留腰身曲线，配吊带或连衣裙都精致好看。',
        priceRange: '¥79 - ¥139',
        keywordCore: '夏季短款薄款冰丝防晒针织开衫 显腰细',
        baseScore: 93
      },
      {
        id: 'su-hg-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '极简细链条金属耳坠',
        fitTags: ['修饰脸型', '清凉精致', '夏日点睛'],
        baseReason: '轻盈细金属线条提升夏日穿搭的精致度与光泽感。',
        priceRange: '¥39 - ¥89',
        keywordCore: '极简长款细链条耳线 显脸瘦小众耳饰',
        baseScore: 90
      }
    ],
    '倒三角身材': [
      {
        id: 'su-inv-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '大V领无袖/宽肩带垂感背心',
        fitTags: ['纵向显肩窄', '清爽高级', '百搭内搭'],
        baseReason: '宽肩带+大V领巧妙切割肩部宽度，避免细吊带或一字领放大肩宽。',
        priceRange: '¥69 - ¥129',
        keywordCore: '夏季大V领宽肩带垂感无袖背心 显肩窄',
        baseScore: 97
      },
      {
        id: 'su-inv-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰蓬松棉质A字大摆半裙',
        fitTags: ['平衡肩宽', '透气舒适', '夏日法式'],
        baseReason: '轻挺棉质大裙摆自然增加下身轮廓感，轻松中和上半身宽度。',
        priceRange: '¥109 - ¥189',
        keywordCore: '夏季高腰纯棉大摆A字伞裙 白色半身长裙',
        baseScore: 96
      },
      {
        id: 'su-inv-3',
        category: '外套',
        wardrobeCat: '上衣',
        name: '落肩宽松亚麻防晒衬衫',
        fitTags: ['柔化肩线', '透气防晒', '松弛随性'],
        baseReason: '软糯落肩亚麻弱化肩部线条，敞开当防晒外套穿舒适又显瘦。',
        priceRange: '¥99 - ¥169',
        keywordCore: '夏季宽松落肩亚麻防晒衬衫 薄款透气',
        baseScore: 93
      },
      {
        id: 'su-inv-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '法式编织镂空大容量草编包',
        fitTags: ['平衡上下量感', '夏日度假风', '实用能装'],
        baseReason: '自然垂在胯侧的编织包增添下半身视觉分量，夏日出街氛围感满满。',
        priceRange: '¥79 - ¥159',
        keywordCore: '夏季法式大容量草编包 度假通勤单肩',
        baseScore: 89
      }
    ],
    'H型/矩形身材': [
      {
        id: 'su-h-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '抽褶收腰短款露锁骨T恤',
        fitTags: ['打造腰线', '清爽减龄', '拒绝直筒'],
        baseReason: '侧边抽绳褶皱自然收紧腰部，轻松穿出利落灵动的夏日比例。',
        priceRange: '¥69 - ¥129',
        keywordCore: '夏季侧边抽绳褶皱短款T恤 显腰细显高',
        baseScore: 96
      },
      {
        id: 'su-h-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰百褶学院风A字短裙/中裙',
        fitTags: ['增加臀胯弧度', '青春活力', '拉长腿线'],
        baseReason: '利落褶皱撑起下半身微蓬轮廓，搭配短款上衣秒变黄金腰臀比。',
        priceRange: '¥89 - ¥159',
        keywordCore: '夏季高腰百褶A字半身裙 防走光显腿长',
        baseScore: 95
      },
      {
        id: 'su-h-3',
        category: '外套',
        wardrobeCat: '上衣',
        name: '短款系带薄纱防晒罩衫',
        fitTags: ['腰部打结提比例', '轻薄透气', '温柔防晒'],
        baseReason: '下摆打结设计在腰间形成视觉收束点，防晒同时修饰身形曲线。',
        priceRange: '¥69 - ¥139',
        keywordCore: '夏季短款系带防晒罩衫 薄款透气空调衫',
        baseScore: 92
      },
      {
        id: 'su-h-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '轻巧糖果色斜挎迷你小包',
        fitTags: ['高亮标记腰线', '夏日元气', '轻装出行'],
        baseReason: '亮色迷你包斜挎在腰部上方，自然划分身材比例。',
        priceRange: '¥89 - ¥169',
        keywordCore: '夏季马卡龙色迷你斜挎包 轻便百搭女',
        baseScore: 90
      }
    ],
    '标准均衡型': [
      {
        id: 'su-std-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '重磅精梳纯棉正肩白T恤',
        fitTags: ['夏日基石', '挺括不透', '万能百搭'],
        baseReason: '优质正肩白T是夏季衣橱的百搭核心，单穿干净利落，配任何下装都不出错。',
        priceRange: '¥59 - ¥119',
        keywordCore: '夏季重磅纯棉正肩白色短袖T恤 不透显瘦',
        baseScore: 96
      },
      {
        id: 'su-std-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '天丝亚麻高腰直筒休闲裤',
        fitTags: ['清凉透气', '高级松弛感', '显腿直'],
        baseReason: '天丝亚麻兼顾垂坠感与透气性，高温天气也能穿出毫不费力的老钱风。',
        priceRange: '¥119 - ¥199',
        keywordCore: '夏季天丝亚麻高腰直筒阔腿裤 薄款透气',
        baseScore: 95
      },
      {
        id: 'su-std-3',
        category: '外套',
        wardrobeCat: '上衣',
        name: 'UPF50+冰感轻薄防晒衬衫',
        fitTags: ['一衣多穿', '清爽防晒', '通勤出游'],
        baseReason: '既可当防晒外套叠穿吊带，也可单穿配西装裤，夏季实用率极高。',
        priceRange: '¥89 - ¥159',
        keywordCore: '夏季薄款冰丝防晒衬衫 宽松透气防紫外线',
        baseScore: 93
      },
      {
        id: 'su-std-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '复古方框偏光太阳镜',
        fitTags: ['防晒护眼', '气场加分', '修饰脸型'],
        baseReason: '夏日出街一键提升时髦度与清爽气场。',
        priceRange: '¥69 - ¥159',
        keywordCore: '复古方框偏光墨镜女 防紫外线显脸小',
        baseScore: 90
      }
    ]
  },
  '秋季': {
    '梨形身材': [
      {
        id: 'au-pear-1',
        category: '外套',
        wardrobeCat: '上衣',
        name: '短款美拉德麂皮/夹克外套',
        fitTags: ['梨形身材优选', '秋日美拉德', '拉高腰线'],
        baseReason: '挺括短款夹克增加上半身立体度，轻松打造上短下长的显瘦比例。',
        priceRange: '¥199 - ¥349',
        keywordCore: '秋季美拉德短款麂皮夹克外套 梨形显高',
        baseScore: 97
      },
      {
        id: 'au-pear-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰垂感A字百褶毛呢/西装长裙',
        fitTags: ['遮胯显瘦', '秋日质感', '通勤优雅'],
        baseReason: '高腰顺滑A字摆藏肉能力满分，配短外套或针织衫都极具秋日层次感。',
        priceRange: '¥139 - ¥229',
        keywordCore: '秋季高腰A字垂感半身长裙 梨形身材遮胯',
        baseScore: 96
      },
      {
        id: 'au-pear-3',
        category: '上装',
        wardrobeCat: '上衣',
        name: '浅燕麦色软糯坑条针织开衫',
        fitTags: ['提亮上半身', '温柔叠穿', '早秋刚需'],
        baseReason: '浅色系视觉膨胀效应柔和拓宽上半身，搭配深色高腰裤形成完美明暗对比。',
        priceRange: '¥109 - ¥189',
        keywordCore: '秋季燕麦色短款针织开衫 温柔百搭内搭',
        baseScore: 94
      },
      {
        id: 'au-pear-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '复古羊毛贝雷帽',
        fitTags: ['视觉焦点上移', '秋日氛围', '修饰头型'],
        baseReason: '把视线牢牢吸引在头肩区域，瞬间提升秋日穿搭精致度。',
        priceRange: '¥49 - ¥99',
        keywordCore: '秋季复古纯色羊毛贝雷帽 显脸小百搭',
        baseScore: 90
      }
    ],
    '沙漏型身材': [
      {
        id: 'au-hg-1',
        category: '上装',
        wardrobeCat: '上衣',
        name: '法式茶歇修身方领针织衫',
        fitTags: ['沙漏型优选', '显瘦锁骨', '秋日温柔'],
        baseReason: '柔和包裹身材曲线，方领与收腰下摆尽显优雅比例。',
        priceRange: '¥99 - ¥179',
        keywordCore: '秋季法式方领修身针织衫 显身材打底',
        baseScore: 97
      },
      {
        id: 'au-hg-2',
        category: '外套',
        wardrobeCat: '上衣',
        name: '收腰系带垂感长款风衣',
        fitTags: ['X型收腰', '经典秋装', '气质满分'],
        baseReason: '收紧腰带即可突出纤细腰身，秋季通勤与出游都自带高级滤镜。',
        priceRange: '¥269 - ¥459',
        keywordCore: '秋季经典收腰系带垂感长风衣 显瘦气质',
        baseScore: 96
      },
      {
        id: 'au-hg-3',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰微喇复古蓝牛仔裤',
        fitTags: ['放大腰臀比', '拉长腿线', '秋日百搭'],
        baseReason: '复古深蓝牛仔贴合臀腿曲线，配短靴或乐福鞋腿长一米八。',
        priceRange: '¥139 - ¥229',
        keywordCore: '秋季高腰微喇复古蓝牛仔裤 显身材腿长',
        baseScore: 94
      },
      {
        id: 'au-hg-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '焦糖色牛皮细腰带',
        fitTags: ['收束腰线', '美拉德色系', '质感点睛'],
        baseReason: '为秋季针织裙与风衣增添精致收腰细节。',
        priceRange: '¥59 - ¥119',
        keywordCore: '秋季焦糖色真皮细腰带 复古百搭女',
        baseScore: 91
      }
    ],
    '倒三角身材': [
      {
        id: 'au-inv-1',
        category: '下装',
        wardrobeCat: '下裙',
        name: '复古格纹高腰大摆伞裙',
        fitTags: ['平衡肩宽', '英伦秋日', '显瘦遮肉'],
        baseReason: '经典格纹与蓬松伞裙轮廓有效扩充下身视觉量感，轻松弱化肩宽。',
        priceRange: '¥139 - ¥229',
        keywordCore: '秋季复古格纹高腰A字大摆半身长裙',
        baseScore: 97
      },
      {
        id: 'au-inv-2',
        category: '外套',
        wardrobeCat: '上衣',
        name: '插肩袖宽松卡其长风衣',
        fitTags: ['柔化宽肩', '潇洒垂坠', '早秋经典'],
        baseReason: '流畅的插肩袖线完美包裹肩部，避免正肩外套带来的紧绷与宽大感。',
        priceRange: '¥259 - ¥439',
        keywordCore: '秋季插肩袖宽松卡其色长风衣 显肩窄',
        baseScore: 96
      },
      {
        id: 'au-inv-3',
        category: '上装',
        wardrobeCat: '上衣',
        name: '深咖色V领软糯羊绒针织衫',
        fitTags: ['收缩色显窄', '秋日美拉德', '软糯亲肤'],
        baseReason: '深咖色+V领双重弱化上半身宽度，配浅色下装更显比例协调。',
        priceRange: '¥129 - ¥219',
        keywordCore: '秋季深咖色V领宽松针织衫 显瘦显肩窄',
        baseScore: 93
      },
      {
        id: 'au-inv-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '美拉德麂皮大容量单肩包',
        fitTags: ['平衡下身视觉', '秋日质感', '通勤百搭'],
        baseReason: '自然垂于胯侧的麂皮托特包既实用又能平衡倒三角身形。',
        priceRange: '¥139 - ¥269',
        keywordCore: '秋季美拉德棕色麂皮大容量单肩托特包',
        baseScore: 90
      }
    ],
    'H型/矩形身材': [
      {
        id: 'au-h-1',
        category: '外套',
        wardrobeCat: '上衣',
        name: '短款格纹毛呢小西装/夹克',
        fitTags: ['塑造高腰线', '复古英伦', '立体有型'],
        baseReason: '挺括短款剪裁在腰部利落收尾，搭配高腰下装立显三七比例。',
        priceRange: '¥199 - ¥349',
        keywordCore: '秋季短款复古格纹小西装外套 显高显比例',
        baseScore: 96
      },
      {
        id: 'au-h-2',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰卡其色工装/伞状半身裙',
        fitTags: ['打造腰臀曲线', '秋日利落', '层次感强'],
        baseReason: '立体口袋与A字廓形为直线身形增添柔和曲线美。',
        priceRange: '¥129 - ¥219',
        keywordCore: '秋季高腰卡其色A字半身裙 显腰细显瘦',
        baseScore: 95
      },
      {
        id: 'au-h-3',
        category: '上装',
        wardrobeCat: '上衣',
        name: '撞色假两件/叠穿针织卫衣',
        fitTags: ['层次丰富', '减龄随性', '告别平淡'],
        baseReason: '利用领口和下摆的叠穿层次感，让H型身材的穿搭更具造型看点。',
        priceRange: '¥109 - ¥189',
        keywordCore: '秋季假两件叠穿针织上衣 宽松显瘦',
        baseScore: 92
      },
      {
        id: 'au-h-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '复古金扣法棍斜挎包',
        fitTags: ['定位高腰线', '秋日精致', '百搭日常'],
        baseReason: '斜挎在腰线处作为视觉分割点，拉长下半身比例。',
        priceRange: '¥119 - ¥229',
        keywordCore: '秋季复古棕色金扣斜挎法棍包 百搭',
        baseScore: 90
      }
    ],
    '标准均衡型': [
      {
        id: 'au-std-1',
        category: '外套',
        wardrobeCat: '上衣',
        name: '经典廓形卡其色长风衣',
        fitTags: ['秋日灵魂单品', '大气百搭', '耐穿多年'],
        baseReason: '衣橱必备的秋季战袍，内搭白T牛仔裤或针织裙都能轻松出片。',
        priceRange: '¥269 - ¥469',
        keywordCore: '秋季经典廓形卡其色长款风衣 垂感高级',
        baseScore: 96
      },
      {
        id: 'au-std-2',
        category: '上装',
        wardrobeCat: '上衣',
        name: '复古条纹翻领Polo针织衫',
        fitTags: ['知识分子风', '单穿叠穿皆宜', '质感升级'],
        baseReason: '早秋单穿清爽干练，深秋作为风衣、大衣内搭也非常有层次感。',
        priceRange: '¥119 - ¥199',
        keywordCore: '秋季复古条纹翻领Polo针织衫 知识分子风',
        baseScore: 94
      },
      {
        id: 'au-std-3',
        category: '下装',
        wardrobeCat: '下裙',
        name: '高腰深灰垂感西装直筒裤',
        fitTags: ['高级中性色', '修饰腿型', '通勤神器'],
        baseReason: '深灰色自带秋日静谧高级感，几乎可以匹配衣橱里90%的上装。',
        priceRange: '¥139 - ¥229',
        keywordCore: '秋季深灰色高腰垂感西装直筒裤 显腿长',
        baseScore: 94
      },
      {
        id: 'au-std-4',
        category: '配饰',
        wardrobeCat: '配饰',
        name: '美拉德色系撞色针织披肩',
        fitTags: ['一物两用', '点亮素色穿搭', '秋日氛围'],
        baseReason: '随性搭在衬衫或T恤肩头，立刻穿出时髦博主感。',
        priceRange: '¥59 - ¥119',
        keywordCore: '秋季撞色针织小披肩 搭衬衫氛围感',
        baseScore: 90
      }
    ]
  }
};

// 从衣橱文案中提取常见风格与色系关键词
const STYLE_KEYWORDS = [
  '法式', '复古', '极简', '通勤', '学院', '温柔', '甜酷', '休闲',
  '国风', '汉服', '森系', '日系', '辣妹', '运动', '慵懒', '美拉德',
  '高腰', '宽松', '修身', 'A字', '阔腿', '针织', '棉麻', '真丝',
  '黑色', '白色', '米白', '燕麦', '卡其', '棕色', '蓝色', '粉色', '绿色', '灰色', '红色'
];

Page({
  data: {
    seasons: SEASONS,
    categoryFilters: CATEGORY_FILTERS,
    currentMonth: 12,
    detectedSeason: '冬季',
    currentSeason: '冬季',
    currentCategory: '全部',

    bodyProfile: DEFAULT_BODY_PROFILE,
    bodyType: '梨形身材',
    bodyStrategy: BODY_STRATEGIES['梨形身材'],

    wardrobeStats: {
      total: 0,
      seasonCount: 0,
      tops: 0,
      bottoms: 0,
      accessories: 0
    },
    styleTags: ['简约百搭', '日常通勤'],
    gapDiagnosis: '',

    recommendList: [],
    filteredList: []
  },

  onLoad() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const detectedSeason = this.detectSeasonByMonth(month);
    this.setData({
      currentMonth: month,
      detectedSeason,
      currentSeason: detectedSeason
    });
    this.refreshRecommendations();
  },

  onShow() {
    // 每次切换回本页时同步最新的身材档案与衣橱数据
    this.refreshRecommendations();
  },

  detectSeasonByMonth(month) {
    if (month >= 3 && month <= 5) return '春季';
    if (month >= 6 && month <= 8) return '夏季';
    if (month >= 9 && month <= 11) return '秋季';
    return '冬季';
  },

  // 计算用户体型分类（与 body-profile / add-outfit 保持一致）
  classifyBodyType(profile) {
    const { shoulder, chest, waist, hip } = profile;
    const wth = hip ? waist / hip : 0.7;
    if (wth <= 0.72 && Math.abs((chest || 84) - (hip || 90)) <= 5) {
      return '沙漏型身材';
    }
    if ((hip || 90) - (chest || 84) >= 5 && wth < 0.78) {
      return '梨形身材';
    }
    if ((chest || 84) - (hip || 90) >= 5 || (shoulder || 38) >= 41) {
      return '倒三角身材';
    }
    if (wth >= 0.8) {
      return 'H型/矩形身材';
    }
    return '标准均衡型';
  },

  // 匹配衣橱单品的季节字段（衣橱中 season 为 '夏' / '春秋' / '冬'）
  isClothMatchSeason(clothSeason, targetSeason) {
    if (!clothSeason) return false;
    if (targetSeason === '夏季') return clothSeason.includes('夏');
    if (targetSeason === '冬季') return clothSeason.includes('冬');
    if (targetSeason === '春季' || targetSeason === '秋季') {
      return clothSeason.includes('春') || clothSeason.includes('秋');
    }
    return false;
  },

  // 分析用户衣橱高频风格/色系/版型标签及分类缺口
  analyzeWardrobe(clothes, season) {
    const stats = {
      total: clothes.length,
      seasonCount: 0,
      tops: 0,
      bottoms: 0,
      accessories: 0
    };

    const freqMap = {};
    const skipKeys = new Set(['id', '_id', 'imageUrl', 'createdAt', 'sizes', 'category', 'season']);

    clothes.forEach(item => {
      if (item.category === '上衣') stats.tops += 1;
      else if (item.category === '下裙') stats.bottoms += 1;
      else if (item.category === '配饰') stats.accessories += 1;

      if (this.isClothMatchSeason(item.season, season)) {
        stats.seasonCount += 1;
      }

      // 1. 统计动态自定义属性的值（如风格、色系、袖型、材质等）
      Object.keys(item).forEach(key => {
        if (skipKeys.has(key)) return;
        const val = item[key];
        if (typeof val === 'string') {
          const trimmed = val.trim();
          if (trimmed && trimmed.length <= 10 && key !== 'name' && key !== 'remark') {
            freqMap[trimmed] = (freqMap[trimmed] || 0) + 2;
          }
        }
      });

      // 2. 从名称和备注中提取高频风格/色系/版型词
      const textPool = `${item.name || ''} ${item.remark || ''}`;
      STYLE_KEYWORDS.forEach(kw => {
        if (textPool.includes(kw)) {
          freqMap[kw] = (freqMap[kw] || 0) + 1;
        }
      });
    });

    const sortedTags = Object.entries(freqMap)
      .sort((a, b) => b[1] - a[1])
      .map(entry => entry[0])
      .slice(0, 5);

    const styleTags = sortedTags.length > 0 ? sortedTags : ['简约百搭', '质感基础款', '日常通勤'];

    // 识别衣橱缺口分类
    const missingCategories = [];
    let gapDiagnosis = '';

    if (stats.total === 0) {
      missingCategories.push('上衣', '下裙', '配饰');
      gapDiagnosis = `衣橱暂未录入单品，已先按「${season} + 身材档案」为你精选高契合度核心胶囊单品。`;
    } else {
      if (stats.tops === 0 || stats.tops < stats.bottoms) missingCategories.push('上衣');
      if (stats.bottoms === 0 || stats.bottoms <= Math.floor(stats.tops / 2)) missingCategories.push('下裙');
      if (stats.accessories === 0) missingCategories.push('配饰');

      const gapNames = [];
      if (missingCategories.includes('上衣')) gapNames.push('上装/外套');
      if (missingCategories.includes('下裙')) gapNames.push('下装/半裙');
      if (missingCategories.includes('配饰')) gapNames.push('点睛配饰');

      if (stats.seasonCount === 0) {
        gapDiagnosis = `你的衣橱共有 ${stats.total} 件衣物，但「${season}」单品为空，建议优先补齐当季核心外套与下装。`;
      } else if (gapNames.length > 0) {
        gapDiagnosis = `检测到衣橱中${gapNames.join('、')}相对稀缺，已为你优先置顶可补齐搭配短板的单品。`;
      } else {
        gapDiagnosis = `衣橱品类较均衡（${season}已有 ${stats.seasonCount} 件），已结合你常穿的「${styleTags[0]}」风格推荐进阶焕新单品。`;
      }
    }

    return {
      stats,
      styleTags,
      hasRealTags: sortedTags.length > 0,
      missingCategories,
      gapDiagnosis
    };
  },

  refreshRecommendations() {
    const profile = wx.getStorageSync('user_body_profile') || DEFAULT_BODY_PROFILE;
    const bodyType = this.classifyBodyType(profile);
    const bodyStrategy = BODY_STRATEGIES[bodyType] || BODY_STRATEGIES['标准均衡型'];

    const clothes = localStorage.getClothes() || [];
    const season = this.data.currentSeason;
    const analysis = this.analyzeWardrobe(clothes, season);

    const seasonMap = RECOMMEND_CATALOG[season] || RECOMMEND_CATALOG['冬季'];
    const rawItems = seasonMap[bodyType] || seasonMap['标准均衡型'];

    const primaryStyle = analysis.hasRealTags ? analysis.styleTags[0] : '';

    const enrichedList = rawItems.map(item => {
      const isGapFill = analysis.missingCategories.includes(item.wardrobeCat);
      let matchScore = item.baseScore;
      if (isGapFill) matchScore = Math.min(99, matchScore + 2);

      // 动态拼装个性化穿搭理由
      let personalizedReason = item.baseReason;
      if (isGapFill && analysis.stats.total > 0) {
        personalizedReason = `【补齐衣橱缺口】${personalizedReason}`;
      }
      if (primaryStyle) {
        personalizedReason += ` 可与你衣橱中高频的「${primaryStyle}」单品轻松组搭。`;
      }

      // 动态拼装精准淘宝搜索关键词
      const keywordSuffix = primaryStyle && !item.keywordCore.includes(primaryStyle)
        ? ` ${primaryStyle}`
        : '';
      const taobaoKeyword = `${item.keywordCore}${keywordSuffix}`.trim();

      return {
        ...item,
        isGapFill,
        matchScore,
        reason: personalizedReason,
        taobaoKeyword
      };
    });

    // 缺口补齐单品 + 高契合度优先排序
    enrichedList.sort((a, b) => {
      if (a.isGapFill !== b.isGapFill) return a.isGapFill ? -1 : 1;
      return b.matchScore - a.matchScore;
    });

    this.setData({
      bodyProfile: profile,
      bodyType,
      bodyStrategy,
      wardrobeStats: analysis.stats,
      styleTags: analysis.styleTags,
      gapDiagnosis: analysis.gapDiagnosis,
      recommendList: enrichedList
    }, () => {
      this.applyCategoryFilter();
    });
  },

  applyCategoryFilter() {
    const { recommendList, currentCategory } = this.data;
    const filteredList = currentCategory === '全部'
      ? recommendList
      : recommendList.filter(item => item.category === currentCategory);
    this.setData({ filteredList });
  },

  onSeasonTap(e) {
    const { season } = e.currentTarget.dataset;
    if (season === this.data.currentSeason) return;
    this.setData({ currentSeason: season }, () => {
      this.refreshRecommendations();
    });
  },

  onCategoryTap(e) {
    const { category } = e.currentTarget.dataset;
    this.setData({ currentCategory: category }, () => {
      this.applyCategoryFilter();
    });
  },

  // 跳转淘宝购买闭环：复制精准搜索词 + 弹窗提示
  onGoTaobao(e) {
    const { keyword } = e.currentTarget.dataset;
    if (!keyword) return;

    wx.setClipboardData({
      data: keyword,
      success: () => {
        wx.hideToast();
        wx.showModal({
          title: '已复制淘宝搜索词',
          content: `已复制淘宝专属搜索词：【${keyword}】，打开手机淘宝即可自动搜索同款！`,
          confirmText: '我知道了',
          confirmColor: '#ff5000',
          showCancel: false
        });
      },
      fail: () => {
        wx.showModal({
          title: '复制失败',
          content: `请手动搜索关键词：【${keyword}】`,
          confirmText: '我知道了',
          showCancel: false
        });
      }
    });
  },

  goBodyProfile() {
    wx.switchTab({
      url: '/pages/body-profile/body-profile'
    });
  },

  goWardrobe() {
    wx.switchTab({
      url: '/pages/wardrobe/wardrobe'
    });
  }
});
