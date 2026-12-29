'use strict';

const ejs = require('ejs');
const path = require('path');
const { i18n, BGMTV_TYPE, getSubjectType } = require('./util');
const fs = require('hexo-fs');
const log = require('hexo-log').default({
  debug: false,
  silent: false
});

module.exports = async function (locals) {
  const { config } = this;
  if (!config?.bangumis?.enable) {
    return;
  }

  let { root } = config;
  if (root.endsWith('/')) {
    root = root.slice(0, root.length - 1);
  }
  const subjectType = getSubjectType(config.bangumis.subject_type);
  let wantWatch = [];
  let watching = [];
  let watched = [];
  if (!fs.existsSync(path.join(this.source_dir, '/_data/bangumis/bangumis.json'))) {
    log.info('Can\'t find bangumis.json, please use "hexo bangumis -u" command to get data');
  } else {
    ({ wantWatch, watching, watched } = JSON.parse(fs.readFileSync(path.join(this.source_dir, '/_data/bangumis/bangumis.json'))));

    // Keep existing hand-edited lists intact unless a type was explicitly requested.
    if (config.bangumis.subject_type !== undefined) {
      const matches = (item) => item.type === BGMTV_TYPE[subjectType] || Number(item.type) === subjectType;
      wantWatch = wantWatch.filter(matches);
      watching = watching.filter(matches);
      watched = watched.filter(matches);
    }

    log.info(`${wantWatch.length + watching.length + watched.length} bangumis have been loaded`);
  }

  // eslint-disable-next-line no-underscore-dangle
  const __ = i18n.__(config.language);
  const showEpisodes = subjectType === 2 || subjectType === 6;
  const statusLabel = (key) => __(showEpisodes ? key : `${subjectType}.${key}`);

  const contents = await ejs.renderFile(path.join(__dirname, 'templates/bangumi.ejs'), {
    quote: config.bangumis.quote,
    show: config.bangumis.show || 1,
    loading: config.bangumis.loading,
    color_meta: config.bangumis.color_meta ? `style="color:${config.bangumis.color_meta}"` : '',
    color: config.bangumis.color ? `style="color:${config.bangumis.color}"` : '',
    lazyload: config.bangumis.lazyload ?? true,
    margin: config.bangumis.margin ?? '20px',
    download_image: config.bangumis.download_image ?? false,
    image_level: config.bangumis.image_level ?? 'c',
    // when not localizing images, the page links straight to the image CDN;
    // use the first configured image mirror, falling back to the official one
    image_base: (config.bangumis.image_mirrors?.[0] || 'https://lain.bgm.tv').replace(/\/+$/, ''),
    wantWatch,
    watched,
    watching,
    showEpisodes,
    statusLabel,
    __,
    root
  }, { async: false });

  const customPath = config.bangumis.path;
  return {
    path: customPath || ('bangumis/index.html'),
    data: {
      title: config.bangumis.title,
      content: contents,
      ...config?.bangumis?.extra_options
    },
    layout: ['page', 'post']
  };
};
