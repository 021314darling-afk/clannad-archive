// CLANNAD · 光玉纪事 主交互脚本
(function () {
  var THEME_KEY = 'clannad_archive_theme';
  var ORBS_KEY = 'clannad_archive_lit_orbs';
  var PARTICLES_KEY = 'clannad_archive_particles';

  var characters = Array.isArray(window.CLANNAD_CHARACTERS) ? window.CLANNAD_CHARACTERS : [];
  var galleryItems = Array.isArray(window.CLANNAD_GALLERY) ? window.CLANNAD_GALLERY : [];
  var quotes = Array.isArray(window.CLANNAD_QUOTES) ? window.CLANNAD_QUOTES : [];

  var state = {
    theme: loadStorage(THEME_KEY, 'sakura'),
    particles: loadStorage(PARTICLES_KEY, 'on') !== 'off',
    charFilter: '全部',
    charQuery: '',
    galleryFilter: '全部',
    quoteFilter: '全部',
    litOrbs: loadJsonArray(ORBS_KEY),
    spotlightIndex: 0,
    lightboxList: [],
    lightboxIndex: 0
  };

  function loadStorage(key, fallback) {
    try {
      return window.localStorage.getItem(key) || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {}
  }

  function loadJsonArray(key) {
    try {
      var raw = window.localStorage.getItem(key);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2200);
  }

  // 生成专属团子 SVG 头像（当未设置本地人物头像图片时使用）
  function renderDangoAvatar(char, large) {
    if (char.avatar) {
      return '<img src="' + escapeHtml(char.avatar) + '" alt="' + escapeHtml(char.name) + '" loading="lazy" />';
    }
    var size = large ? 64 : 52;
    return (
      '<svg viewBox="0 0 64 56" width="' + size + '" height="' + Math.round(size * 0.875) + '" aria-hidden="true">' +
      '<ellipse cx="32" cy="31" rx="25" ry="20" fill="' + escapeHtml(char.color) + '" />' +
      '<ellipse cx="23" cy="27" rx="2.4" ry="4" fill="#32232c" />' +
      '<ellipse cx="41" cy="27" rx="2.4" ry="4" fill="#32232c" />' +
      '<ellipse cx="17" cy="33" rx="3.8" ry="2" fill="rgba(255,255,255,0.45)" />' +
      '<ellipse cx="47" cy="33" rx="3.8" ry="2" fill="rgba(255,255,255,0.45)" />' +
      '</svg>'
    );
  }

  // 主题切换
  function applyTheme(theme) {
    state.theme = theme === 'orbs' ? 'orbs' : 'sakura';
    document.documentElement.setAttribute('data-theme', state.theme);
    saveStorage(THEME_KEY, state.theme);

    var icon = document.getElementById('theme-icon');
    var label = document.getElementById('theme-label');
    var heroSwitch = document.getElementById('hero-theme-switch');

    if (state.theme === 'orbs') {
      if (icon) icon.textContent = '✨';
      if (label) label.textContent = '樱花坂';
      if (heroSwitch) heroSwitch.textContent = '切换回樱花坂白天';
    } else {
      if (icon) icon.textContent = '🌸';
      if (label) label.textContent = '光玉夜空';
      if (heroSwitch) heroSwitch.textContent = '切换到光玉星空';
    }

    if (window.CLANNAD_PARTICLES) {
      window.CLANNAD_PARTICLES.refreshTheme();
    }
  }

  function toggleTheme() {
    applyTheme(state.theme === 'sakura' ? 'orbs' : 'sakura');
  }

  function applyParticlesToggle(enabled) {
    state.particles = Boolean(enabled);
    saveStorage(PARTICLES_KEY, state.particles ? 'on' : 'off');
    var btn = document.getElementById('particles-toggle');
    if (btn) btn.setAttribute('aria-pressed', String(state.particles));
    if (window.CLANNAD_PARTICLES) {
      window.CLANNAD_PARTICLES.setEnabled(state.particles);
    }
  }

  // 更新概览统计
  function updateStats() {
    var cEl = document.getElementById('stat-characters');
    var gEl = document.getElementById('stat-gallery');
    var qEl = document.getElementById('stat-quotes');
    var oEl = document.getElementById('stat-orbs');
    if (cEl) cEl.textContent = String(characters.length);
    if (gEl) gEl.textContent = String(galleryItems.length);
    if (qEl) qEl.textContent = String(quotes.length);
    if (oEl) oEl.textContent = String(state.litOrbs.length);
  }

  // 渲染人物图鉴
  function renderCharacters() {
    var grid = document.getElementById('character-grid');
    if (!grid) return;

    var query = state.charQuery.trim().toLowerCase();
    var filtered = characters.filter(function (c) {
      var matchArc = state.charFilter === '全部' || c.arc === state.charFilter;
      if (!matchArc) return false;
      if (!query) return true;
      var hay = [c.name, c.jpName, c.role, c.cv, c.summary, c.dangoLabel].join(' ').toLowerCase();
      return hay.indexOf(query) !== -1;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state">没有找到匹配的人物，试试换个关键词或筛选条件吧。</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(function (c) {
        return (
          '<button type="button" class="char-card" data-char-id="' + escapeHtml(c.id) + '">' +
          '<div class="char-cover" style="background:' + escapeHtml(c.accentBg) + '">' +
          renderDangoAvatar(c, false) +
          '</div>' +
          '<div class="char-card-body">' +
          '<div class="char-meta">' +
          '<h3>' + escapeHtml(c.name) + '</h3>' +
          '<div class="char-jp">' + escapeHtml(c.jpName) + '</div>' +
          '</div>' +
          '<div class="char-badges">' +
          '<span class="badge">' + escapeHtml(c.arc) + '</span>' +
          '<span class="badge badge-neutral">' + escapeHtml(c.role) + '</span>' +
          '</div>' +
          '<p class="char-summary">' + escapeHtml(c.summary) + '</p>' +
          '<p class="char-quote-preview">“' + escapeHtml(c.quotes[0] || '') + '”</p>' +
          '</div>' +
          '</button>'
        );
      })
      .join('');
  }

  // 打开人物详情弹窗
  function openCharacterModal(charId) {
    var char = null;
    for (var i = 0; i < characters.length; i++) {
      if (characters[i].id === charId) {
        char = characters[i];
        break;
      }
    }
    if (!char) return;

    var modal = document.getElementById('character-modal');
    var body = document.getElementById('modal-char-body');
    if (!modal || !body) return;

    var relationsHtml = (char.relations || [])
      .map(function (rel) {
        return (
          '<button type="button" class="relation-chip" data-jump-char="' + escapeHtml(rel.id) + '">' +
          escapeHtml(rel.label) + ' →</button>'
        );
      })
      .join('');

    var quotesHtml = (char.quotes || [])
      .map(function (q) {
        return '<li>“' + escapeHtml(q) + '”</li>';
      })
      .join('');

    body.innerHTML =
      '<div class="modal-banner" style="background:' + escapeHtml(char.accentBg) + '">' +
      renderDangoAvatar(char, true) +
      '</div>' +
      '<div class="modal-header">' +
      '<div>' +
      '<h2 id="modal-char-name">' + escapeHtml(char.name) + '</h2>' +
      '<div class="char-jp">' + escapeHtml(char.jpName) + '</div>' +
      '<div class="char-badges" style="margin-top:8px;margin-bottom:0">' +
      '<span class="badge">' + escapeHtml(char.arc) + '</span>' +
      '<span class="badge badge-neutral">CV：' + escapeHtml(char.cv) + '</span>' +
      '<span class="badge badge-neutral">生日：' + escapeHtml(char.birthday) + '</span>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<p style="margin:0;color:var(--text-muted)">' + escapeHtml(char.bio) + '</p>' +
      '<div class="modal-section">' +
      '<h4>人物羁绊</h4>' +
      '<div class="relation-list">' + relationsHtml + '</div>' +
      '</div>' +
      '<div class="modal-section">' +
      '<h4>印象台词</h4>' +
      '<ul class="modal-quotes">' + quotesHtml + '</ul>' +
      '</div>';

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCharacterModal() {
    var modal = document.getElementById('character-modal');
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  // 渲染图片画廊
  function renderGallery() {
    var grid = document.getElementById('gallery-grid');
    if (!grid) return;

    var filtered = galleryItems.filter(function (item) {
      return state.galleryFilter === '全部' || item.category === state.galleryFilter;
    });

    state.lightboxList = filtered;

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state">该分类暂时还没有图片。</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(function (item, idx) {
        return (
          '<button type="button" class="gallery-card" data-gallery-idx="' + idx + '">' +
          '<div class="gallery-thumb-wrap">' +
          '<img src="' + escapeHtml(item.src) + '" alt="' + escapeHtml(item.title) + '" loading="lazy" />' +
          '<span class="gallery-tag-float">' + escapeHtml(item.tag) + '</span>' +
          '</div>' +
          '<div class="gallery-body">' +
          '<h3>' + escapeHtml(item.title) + '</h3>' +
          '<p>' + escapeHtml(item.caption) + '</p>' +
          '</div>' +
          '</button>'
        );
      })
      .join('');
  }

  function openLightbox(idx) {
    if (!state.lightboxList.length) return;
    state.lightboxIndex = (idx + state.lightboxList.length) % state.lightboxList.length;
    var item = state.lightboxList[state.lightboxIndex];
    var lb = document.getElementById('gallery-lightbox');
    if (!lb || !item) return;

    document.getElementById('lightbox-img').src = item.src;
    document.getElementById('lightbox-img').alt = item.title;
    document.getElementById('lightbox-tag').textContent = item.category + ' · ' + item.tag;
    document.getElementById('lightbox-counter').textContent = (state.lightboxIndex + 1) + ' / ' + state.lightboxList.length;
    document.getElementById('lightbox-title').textContent = item.title;
    document.getElementById('lightbox-desc').textContent = item.caption;

    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    var lb = document.getElementById('gallery-lightbox');
    if (!lb) return;
    lb.hidden = true;
    document.body.style.overflow = '';
  }

  // 随机聚焦台词
  function renderSpotlight(pickRandom) {
    if (!quotes.length) return;
    if (pickRandom && quotes.length > 1) {
      var next = state.spotlightIndex;
      while (next === state.spotlightIndex) {
        next = Math.floor(Math.random() * quotes.length);
      }
      state.spotlightIndex = next;
    }
    var q = quotes[state.spotlightIndex];
    document.getElementById('spotlight-text').textContent = '“' + q.text + '”';
    document.getElementById('spotlight-speaker').textContent = '—— ' + q.speaker;
    document.getElementById('spotlight-scene').textContent = '· ' + q.scene;
  }

  // 渲染经典台词墙
  function renderQuotes() {
    var grid = document.getElementById('quotes-grid');
    if (!grid) return;

    var filtered = quotes.filter(function (q) {
      if (state.quoteFilter === '全部') return true;
      if (state.quoteFilter === '已点亮') return state.litOrbs.indexOf(q.id) !== -1;
      return q.arc === state.quoteFilter;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state">还没有点亮任何光玉，点击台词右下角的“点亮光玉”即可收藏在这里。</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(function (q) {
        var isLit = state.litOrbs.indexOf(q.id) !== -1;
        return (
          '<article class="quote-card ' + (isLit ? 'is-orb-lit' : '') + '">' +
          '<div>' +
          '<div class="quote-head">' +
          '<span class="badge">' + escapeHtml(q.arc) + '</span>' +
          '<span class="quote-scene">' + escapeHtml(q.scene) + '</span>' +
          '</div>' +
          '<p class="quote-text" style="margin-top:12px">“' + escapeHtml(q.text) + '”</p>' +
          '</div>' +
          '<div class="quote-foot">' +
          '<span class="quote-speaker">—— ' + escapeHtml(q.speaker) + '</span>' +
          '<div class="quote-actions">' +
          '<button type="button" class="mini-btn ' + (isLit ? 'is-active' : '') + '" data-orb-id="' + escapeHtml(q.id) + '">' +
          (isLit ? '✦ 已点亮' : '✧ 点亮光玉') +
          '</button>' +
          '<button type="button" class="mini-btn" data-copy-id="' + escapeHtml(q.id) + '">复制</button>' +
          '</div>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function toggleOrb(quoteId) {
    var idx = state.litOrbs.indexOf(quoteId);
    if (idx === -1) {
      state.litOrbs.push(quoteId);
      showToast('已点亮一颗记忆光玉 ✦');
    } else {
      state.litOrbs.splice(idx, 1);
      showToast('已收起该光玉');
    }
    saveStorage(ORBS_KEY, JSON.stringify(state.litOrbs));
    updateStats();
    renderQuotes();
  }

  function copyQuote(quoteId) {
    var q = null;
    for (var i = 0; i < quotes.length; i++) {
      if (quotes[i].id === quoteId) {
        q = quotes[i];
        break;
      }
    }
    if (!q) return;
    var text = '“' + q.text + '” —— ' + q.speaker + '（CLANNAD）';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { showToast('已复制台词到剪贴板'); },
        function () { fallbackCopy(text); }
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      showToast('已复制台词到剪贴板');
    } catch (e) {
      showToast('复制失败，请手动选中文字');
    }
    document.body.removeChild(area);
  }

  // 事件绑定
  function bindEvents() {
    var themeBtn = document.getElementById('theme-toggle');
    var heroThemeBtn = document.getElementById('hero-theme-switch');
    var particlesBtn = document.getElementById('particles-toggle');
    var searchInput = document.getElementById('char-search');
    var randomBtn = document.getElementById('random-quote-btn');

    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    if (heroThemeBtn) heroThemeBtn.addEventListener('click', toggleTheme);
    if (particlesBtn) {
      particlesBtn.addEventListener('click', function () {
        applyParticlesToggle(!state.particles);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        state.charQuery = e.target.value;
        renderCharacters();
      });
    }

    if (randomBtn) {
      randomBtn.addEventListener('click', function () {
        renderSpotlight(true);
      });
    }

    // 统一点击代理
    document.addEventListener('click', function (e) {
      var charFilterBtn = e.target.closest('[data-char-filter]');
      if (charFilterBtn) {
        state.charFilter = charFilterBtn.getAttribute('data-char-filter');
        document.querySelectorAll('[data-char-filter]').forEach(function (el) {
          el.classList.toggle('is-active', el === charFilterBtn);
        });
        renderCharacters();
        return;
      }

      var galleryFilterBtn = e.target.closest('[data-gallery-filter]');
      if (galleryFilterBtn) {
        state.galleryFilter = galleryFilterBtn.getAttribute('data-gallery-filter');
        document.querySelectorAll('[data-gallery-filter]').forEach(function (el) {
          el.classList.toggle('is-active', el === galleryFilterBtn);
        });
        renderGallery();
        return;
      }

      var quoteFilterBtn = e.target.closest('[data-quote-filter]');
      if (quoteFilterBtn) {
        state.quoteFilter = quoteFilterBtn.getAttribute('data-quote-filter');
        document.querySelectorAll('[data-quote-filter]').forEach(function (el) {
          el.classList.toggle('is-active', el === quoteFilterBtn);
        });
        renderQuotes();
        return;
      }

      var charCard = e.target.closest('[data-char-id]');
      if (charCard) {
        openCharacterModal(charCard.getAttribute('data-char-id'));
        return;
      }

      var jumpChar = e.target.closest('[data-jump-char]');
      if (jumpChar) {
        openCharacterModal(jumpChar.getAttribute('data-jump-char'));
        return;
      }

      if (e.target.closest('[data-close-modal]')) {
        closeCharacterModal();
        return;
      }

      var galleryCard = e.target.closest('[data-gallery-idx]');
      if (galleryCard) {
        openLightbox(parseInt(galleryCard.getAttribute('data-gallery-idx'), 10));
        return;
      }

      if (e.target.closest('[data-close-lightbox]')) {
        closeLightbox();
        return;
      }

      var orbBtn = e.target.closest('[data-orb-id]');
      if (orbBtn) {
        toggleOrb(orbBtn.getAttribute('data-orb-id'));
        return;
      }

      var copyBtn = e.target.closest('[data-copy-id]');
      if (copyBtn) {
        copyQuote(copyBtn.getAttribute('data-copy-id'));
      }
    });

    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    if (prevBtn) prevBtn.addEventListener('click', function () { openLightbox(state.lightboxIndex - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { openLightbox(state.lightboxIndex + 1); });

    // 键盘快捷键
    document.addEventListener('keydown', function (e) {
      var lb = document.getElementById('gallery-lightbox');
      var modal = document.getElementById('character-modal');
      if (lb && !lb.hidden) {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') openLightbox(state.lightboxIndex - 1);
        if (e.key === 'ArrowRight') openLightbox(state.lightboxIndex + 1);
      } else if (modal && !modal.hidden && e.key === 'Escape') {
        closeCharacterModal();
      }
    });

    // 手机端灯箱左右滑动手势
    var stage = document.getElementById('lightbox-stage');
    if (stage) {
      var touchStartX = 0;
      stage.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      }, { passive: true });

      stage.addEventListener('touchend', function (e) {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 45) {
          openLightbox(state.lightboxIndex + (dx < 0 ? 1 : -1));
        }
      }, { passive: true });
    }
  }

  // 初始化
  applyTheme(state.theme);
  applyParticlesToggle(state.particles);
  updateStats();
  renderCharacters();
  renderGallery();
  renderSpotlight(false);
  renderQuotes();
  bindEvents();
})();
