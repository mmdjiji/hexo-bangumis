'use strict';

var _interopRequireDefault = require("@babel/runtime/helpers/interopRequireDefault");
var _defineProperty2 = _interopRequireDefault(require("@babel/runtime/helpers/defineProperty"));
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { (0, _defineProperty2["default"])(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
var I18N = require('hexo-i18n');
var BGMTV_TYPE = {
  1: '书籍',
  2: '动画',
  3: '音乐',
  4: '游戏',
  6: '三次元'
};
var getSubjectType = function getSubjectType() {
  var type = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 2;
  if (typeof type !== 'string' && typeof type !== 'number' || !Object.prototype.hasOwnProperty.call(BGMTV_TYPE, type)) {
    throw new Error('bangumis.subject_type must be 1, 2, 3, 4 or 6');
  }
  return Number(type);
};
var i18n = new I18N({
  languages: ['zh-CN', 'zh-TW', 'en']
});
i18n.set('en', {
  1: {
    wantWatch: 'Wish',
    watching: 'Reading',
    watched: 'Read'
  },
  3: {
    wantWatch: 'Wish',
    watching: 'Listening',
    watched: 'Listened'
  },
  4: {
    wantWatch: 'Wish',
    watching: 'Playing',
    watched: 'Played'
  },
  wantWatch: 'Wish',
  watched: 'Watched',
  watching: 'Watching',
  prev: 'Prev',
  next: 'Next',
  top: 'Top',
  end: 'End'
});
i18n.set('zh-TW', {
  1: {
    wantWatch: '想讀',
    watching: '在讀',
    watched: '已讀'
  },
  3: {
    wantWatch: '想聽',
    watching: '在聽',
    watched: '已聽'
  },
  4: {
    wantWatch: '想玩',
    watching: '在玩',
    watched: '已玩'
  },
  wantWatch: '想看',
  watched: '看过',
  watching: '在看',
  prev: '上一頁',
  next: '下一頁',
  top: '首頁',
  end: '尾頁'
});
var subjectLabels = {
  1: {
    wantWatch: '想读',
    watching: '在读',
    watched: '已读'
  },
  3: {
    wantWatch: '想听',
    watching: '在听',
    watched: '已听'
  },
  4: {
    wantWatch: '想玩',
    watching: '在玩',
    watched: '已玩'
  }
};
i18n.set('zh-Hans', _objectSpread(_objectSpread({}, subjectLabels), {}, {
  wantWatch: '想看',
  watched: '看过',
  watching: '在看',
  prev: '上一页',
  next: '下一页',
  top: '首页',
  end: '尾页'
}));
i18n.set('zh-CN', _objectSpread(_objectSpread({}, subjectLabels), {}, {
  wantWatch: '想看',
  watched: '已看',
  watching: '在看',
  prev: '上一页',
  next: '下一页',
  top: '首页',
  end: '尾页'
}));
module.exports.i18n = i18n;
module.exports.BGMTV_TYPE = BGMTV_TYPE;
module.exports.getSubjectType = getSubjectType;
