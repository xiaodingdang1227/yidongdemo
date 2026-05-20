(function () {
  const TABS = [
    { id: 'home', icon: '🏠', label: '首页', route: 'home' },
    { id: 'hall', icon: '🏛', label: '服务大厅', route: 'hall' },
    { id: 'ai', icon: '🤖', label: 'AI管家', route: 'ai' },
    { id: 'mutual', icon: '💬', label: '余企互助', route: 'mutual' },
    { id: 'profile', icon: '👤', label: '我的', route: 'profile' },
  ];

  const state = {
    loggedIn: sessionStorage.getItem('demo_logged_in') === '1',
    policySeg: 'award',
    selectedPlan: null,
    homeTheme: '社保',
    feedDetail: null,
    messageTab: '全部',
    messageId: null,
    appealId: null,
    eventId: null,
    activityId: null,
    incubationId: null,
    opcPolicyId: null,
    todoId: null,
    fontSize: sessionStorage.getItem('demo_font') || '标准',
    likedPosts: JSON.parse(sessionStorage.getItem('demo_likes') || '[]'),
    dcmmDetailKey: 'dcmm-1',
    heroSlide: 0,
    heroTimer: null,
    mutualSort: '最新',
    mutualType: '全部',
    publishType: '经验分享',
    aiAlertId: null,
    aiChatQ: '',
  };

  const app = document.getElementById('app');
  const tabBar = document.getElementById('tab-bar');
  const statusTitleEl = document.getElementById('status-title');

  const PAGE_TITLES = {
    login: '登录',
    auth: '身份认证',
    home: '首页',
    hall: '服务大厅',
    ai: 'AI企业管家',
    'ai-new': '新办企业专题',
    'ai-chat': '对话',
    'ai-alert-detail': '提醒详情',
    mutual: '余企互助',
    'mutual-detail': '帖子详情',
    'mutual-publish': '我要发布',
    profile: '我的',
    'policy-guide': '政策优导',
    'policy-cmmi': 'CMMI认定',
    'policy-dcmm': 'DCMM三级认证',
    'policy-dcmm-item': '政策详情',
    'policy-ai': 'AI产业政策',
    'policy-cpc': 'CPC政策',
    'policy-plan': '选择服务方案',
    'policy-opc-hub': 'OPC政策',
    'policy-opc-list': '政策原文',
    'policy-opc-detail': '政策详情',
    'policy-incubation': '孵化空间',
    'incubation-detail': '场地详情',
    appeal: '企业诉求',
    'appeal-form': '提交诉求',
    'appeal-detail': '诉求详情',
    assist: '助企互动',
    'appoint-menu': '预约办事',
    'appoint-hall-form': '大厅窗口预约',
    'appoint-hall-list': '我的预约',
    'appoint-home-form': '上门服务预约',
    'appoint-home-history': '接单历史',
    'appoint-nearby': '就近选址经办',
    'appoint-idle': '闲置自备填写',
    'gov-interact': '政企互动',
    activities: '活动中心',
    'activity-detail': '活动详情',
    'event-detail': '座谈会报名',
    messages: '消息中心',
    'message-detail': '消息详情',
    agents: '经办人列表',
    audit: '用户审核',
    feedback: '企业意见反馈',
    'feedback-history': '历史反馈',
    todos: '审批待办',
    'todo-detail': '待办详情',
    'account-settings': '账号设置',
    settings: '设置',
    'invite-agent': '邀请经办人',
    companies: '我的企业',
    'plan-success': '提交成功',
  };

  function getPageTitle(route) {
    const policyScreenKeys = {
      'policy-cmmi': 'cmmi',
      'policy-ai': 'ai',
      'policy-cpc': 'cpc',
    };
    if (policyScreenKeys[route]) {
      return POLICY_DETAIL[policyScreenKeys[route]]?.title || PAGE_TITLES[route] || '政策详情';
    }
    if (route === 'policy-dcmm-item') {
      const key = state.dcmmDetailKey || 'dcmm-1';
      return POLICY_DETAIL[key]?.title || PAGE_TITLES[route];
    }
    if (route === 'policy-dcmm') {
      return MOCK.dcmmHub?.title || PAGE_TITLES[route];
    }
    if (route === 'policy-opc-detail') {
      const p = MOCK.opcPolicies?.find((x) => x.id === state.opcPolicyId);
      return p?.name || PAGE_TITLES[route];
    }
    const tab = TABS.find((t) => t.route === route);
    if (tab) return tab.label;
    return PAGE_TITLES[route] || '涉企服务';
  }

  function setStatusTitle(route) {
    if (!statusTitleEl) return;
    statusTitleEl.textContent = getPageTitle(route);
  }

  function navigate(route, opts = {}) {
    const hash = `#/${route}`;
    try {
      if (opts.replace) {
        history.replaceState({ route }, '', hash);
      } else {
        history.pushState({ route }, '', hash);
      }
    } catch (e) {
      /* file:// 本地打开时 pushState 可能失败 */
    }
    if (location.protocol === 'file:' || location.hash !== hash) {
      location.hash = hash;
    }
    render(route);
  }

  function back() {
    history.back();
  }

  window.addEventListener('popstate', () => render(getRoute()));
  window.addEventListener('hashchange', () => render(getRoute()));

  function getRoute() {
    const hash = location.hash.replace(/^#\/?/, '') || 'login';
    return hash.split('?')[0] || 'login';
  }

  function isTabRoute(route) {
    return TABS.some((t) => t.route === route);
  }

  function navBar(title, showBack = true, rightHtml = '') {
    return `
      <div class="nav-bar">
        ${showBack ? `<button class="nav-back" type="button" data-action="back">‹</button>` : '<span style="width:40px"></span>'}
        <div class="nav-title">${title}</div>
        ${rightHtml || '<span style="width:40px"></span>'}
      </div>`;
  }

  function tags(validity, status) {
    return `<span class="tag tag-gray">${validity}</span><span class="tag tag-green">${status}</span>`;
  }

  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.getElementById('phone-shell').appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2000);
  }


  function clearHeroTimer() {
    if (state.heroTimer) {
      clearInterval(state.heroTimer);
      state.heroTimer = null;
    }
  }

  function setHeroSlide(index) {
    const total = MOCK.banners.length;
    if (!total) return;
    state.heroSlide = ((index % total) + total) % total;
    const track = document.querySelector('[data-hero-track]');
    if (track) track.style.transform = `translateX(-${state.heroSlide * 100}%)`;
    document.querySelectorAll('[data-hero-dot]').forEach((dot) => {
      dot.classList.toggle('active', parseInt(dot.dataset.heroDot, 10) === state.heroSlide);
    });
  }

  function bindHeroCarousel() {
    clearHeroTimer();
    const viewport = document.querySelector('[data-hero-viewport]');
    if (!viewport) return;

    document.querySelectorAll('[data-hero-dot]').forEach((dot) => {
      dot.onclick = (e) => {
        e.stopPropagation();
        setHeroSlide(parseInt(dot.dataset.heroDot, 10));
        bindHeroCarousel();
      };
    });

    if (!viewport.dataset.heroBound) {
      viewport.dataset.heroBound = '1';
      let startX = 0;
      viewport.addEventListener(
        'touchstart',
        (e) => {
          startX = e.touches[0].clientX;
        },
        { passive: true }
      );
      viewport.addEventListener(
        'touchend',
        (e) => {
          const dx = e.changedTouches[0].clientX - startX;
          if (Math.abs(dx) < 40) return;
          setHeroSlide(state.heroSlide + (dx < 0 ? 1 : -1));
          bindHeroCarousel();
        },
        { passive: true }
      );
    }

    state.heroTimer = setInterval(() => {
      setHeroSlide(state.heroSlide + 1);
    }, 4500);
  }


  function messageTabsHtml() {
    const tabs = ['全部', '政策', '活动', '系统', '互动'];
    return `<div class="segments msg-tabs">${tabs
      .map(
        (t) =>
          `<button class="seg-btn ${state.messageTab === t ? 'active' : ''}" type="button" data-msg-tab="${t}">${t}</button>`
      )
      .join('')}</div>`;
  }

  function filterMessages() {
    if (state.messageTab === '全部') return MOCK.messages;
    return MOCK.messages.filter((m) => m.type === state.messageTab);
  }

  function getFilteredFeeds() {
    let list = [...MOCK.feeds];
    if (state.mutualType !== '全部') {
      list = list.filter((f) => f.type === state.mutualType);
    }
    if (state.mutualSort === '最热') {
      list.sort((a, b) => b.likes + b.comments * 3 - (a.likes + a.comments * 3));
    } else {
      list.sort((a, b) => b.ts - a.ts);
    }
    return list;
  }

  function feedTypeTag(type) {
    return `<span class="feed-type-tag feed-type-${type}">${type}</span>`;
  }

  function aiAlertLevelLabel(level) {
    return { urgent: '紧急', warn: '重要', info: '提醒' }[level] || '提醒';
  }

  function aiAlertLevelClass(level) {
    return { urgent: 'ai-alert-urgent', warn: 'ai-alert-warn', info: 'ai-alert-info' }[level] || 'ai-alert-info';
  }

  function aiAlertCardHtml(a) {
    return `
      <article class="card ai-alert-card ${aiAlertLevelClass(a.level)}" data-nav="ai-alert-detail" data-alert-id="${a.id}" role="button" tabindex="0">
        <div class="ai-alert-head">
          <span class="ai-alert-level">${aiAlertLevelLabel(a.level)}</span>
          <span class="ai-alert-cat">${a.category}</span>
          <span class="ai-alert-time">${a.time}</span>
        </div>
        <h4 class="ai-alert-title">${a.title}</h4>
        <p class="ai-alert-desc">${a.desc}</p>
        <span class="link-text">${a.btn} ›</span>
      </article>`;
  }

  function feedCardHtml(f) {
    const liked = state.likedPosts.includes(f.id);
    const hotBadge = f.hot ? '<span class="feed-badge feed-badge-hot">热</span>' : '';
    const excerpt =
      (f.body || '').length > 48 ? `${(f.body || '').slice(0, 48)}…` : f.body || '';
    return `
        <article class="card feed-card" data-nav="mutual-detail" data-id="${f.id}">
          <div class="feed-card-top">
            <div class="feed-head">
              <div class="avatar">企</div>
              <div class="feed-head-meta">
                <span class="feed-company">${f.company}</span>
                <span class="feed-time">${f.time}</span>
              </div>
            </div>
            <div class="feed-tags">${feedTypeTag(f.type)}${hotBadge}</div>
          </div>
          <h4 class="feed-title">${f.title}</h4>
          <p class="feed-excerpt">${excerpt}</p>
          <div class="feed-stats">
            <span class="${liked ? 'liked' : ''}">👍 ${f.likes + (liked ? 1 : 0)}</span>
            <span>💬 ${f.comments}</span>
            <span>👁 ${f.views}</span>
          </div>
        </article>`;
  }

  function renderTabBar(active) {
    tabBar.classList.toggle('hidden', !state.loggedIn || !isTabRoute(active));
    if (!state.loggedIn || !isTabRoute(active)) return;
    tabBar.innerHTML = TABS.map(
      (t) => `
      <button class="tab-item ${t.route === active ? 'active' : ''}" type="button" data-tab="${t.route}">
        <span class="icon">${t.icon}</span>
        <span>${t.label}</span>
      </button>`
    ).join('');
    app.classList.toggle('has-tab', isTabRoute(active));
  }

  function bindCommon() {
    document.querySelectorAll('[data-action="back"]').forEach((el) => {
      el.onclick = () => back();
    });
    document.querySelectorAll('[data-nav]').forEach((el) => {
      el.onclick = () => navigate(el.dataset.nav);
    });
    document.querySelectorAll('[data-tab]').forEach((el) => {
      el.onclick = () => navigate(el.dataset.tab);
    });
    function doLogin() {
      state.loggedIn = true;
      try {
        sessionStorage.setItem('demo_logged_in', '1');
      } catch (e) {
        /* 极少数环境禁用 storage */
      }
      navigate('home', { replace: true });
    }
    function submitAuth() {
      doLogin();
      toast('认证成功');
    }
    document.querySelectorAll('[data-action="login"], [data-action="scan"], [data-action="demo-login"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        doLogin();
      });
    });
    document.querySelector('[data-action="auth-submit"]')?.addEventListener('click', (e) => {
      e.preventDefault();
      submitAuth();
    });
  }

  const screens = {
    auth() {
      return `
        ${navBar('身份认证')}
        <div class="page-pad">
          <div class="form-group"><label>认证类型</label>
            <select><option>法人认证</option><option>经办人认证</option></select>
          </div>
          <div class="form-group"><label>姓名</label><input placeholder="请输入真实姓名" value="${MOCK.agent}" /></div>
          <div class="form-group"><label>身份证号</label><input placeholder="请输入身份证号" /></div>
          <div class="form-group"><label>手机号</label><input value="13800001234" /></div>
          <div class="form-group"><label>验证码</label>
            <div style="display:flex;gap:8px">
              <input style="flex:1" placeholder="6位验证码" />
              <button type="button" class="chip" data-action="send-code">获取验证码</button>
            </div>
          </div>
          <button class="btn-primary" type="button" data-action="auth-submit" style="width:100%;margin-top:8px">提交认证</button>
        </div>`;
    },

    login() {
      return `
        <div class="page login-page">
          <div class="login-logo">企</div>
          <h1>涉企服务</h1>
          <p style="margin-top:8px">余杭区企业一站式服务</p>
          <div class="login-panel">
            <div class="qr-box" data-action="scan">扫码区域<br/>企业扫码登录</div>
            <p class="divider">或</p>
            <button class="btn-primary" type="button" data-action="demo-login" style="width:100%;margin:0">法人/经办人身份认证</button>
            <button class="link-text" type="button" data-nav="auth" style="display:block;width:100%;margin-top:12px">完整认证流程 ›</button>
          </div>
          <p style="margin-top:24px;font-size:12px;opacity:0.75">用户协议 · 隐私政策</p>
        </div>`;
    },

    home() {
      const slides = MOCK.banners
        .map(
          (b, i) => `
        <div class="hero-slide theme-${b.theme}" ${b.nav ? `data-nav="${b.nav}" role="button" tabindex="0"` : ''}>
          <span class="hero-slide-deco" aria-hidden="true"></span>
          <div class="hero-icon">${b.icon}</div>
          <div class="hero-text">
            <h2>${b.title}</h2>
            <p>${b.subtitle}</p>
          </div>
        </div>`
        )
        .join('');

      const dots = MOCK.banners
        .map(
          (_, i) =>
            `<button type="button" class="hero-dot ${state.heroSlide === i ? 'active' : ''}" data-hero-dot="${i}" aria-label="第${i + 1}张"></button>`
        )
        .join('');

      const policyCards = MOCK.homePolicies
        .map(
          (p) => `
        <div class="policy-mini-card" data-nav="policy-${p.id}" role="button" tabindex="0">
          <span class="policy-mini-icon">${p.id === 'cmmi' ? '🏅' : '📊'}</span>
          <span class="policy-mini-name">${p.name}</span>
        </div>`
        )
        .join('');

      const newsItems = MOCK.news
        .map(
          (n) => `
        <div class="news-scroll-item" data-nav="messages">
          <span class="news-scroll-title">${n.title}</span>
          <span class="news-scroll-time">${n.time}</span>
        </div>`
        )
        .join('');
      const newsTrack = newsItems + newsItems;
      const feeds = [...MOCK.feeds]
        .sort((a, b) => b.likes + b.comments * 3 - (a.likes + a.comments * 3))
        .slice(0, 2)
        .map((f) => feedCardHtml(f))
        .join('');

      return `
        <div class="page page-home">
          <section class="hero-carousel" aria-label="首页轮播">
            <div class="hero-carousel-viewport" data-hero-viewport>
              <div class="hero-carousel-track" data-hero-track style="transform:translateX(-${state.heroSlide * 100}%)">${slides}</div>
            </div>
            <div class="hero-carousel-dots">${dots}</div>
          </section>
          <div class="card account-card">
            <div class="account-icon">🏢</div>
            <div>
              <h3>${MOCK.company}</h3>
              <p>经办人：${MOCK.agent}</p>
              <button class="link-text" type="button" data-nav="companies">切换企业</button>
            </div>
          </div>
          <div class="section-head">
            <h2>最新消息</h2>
            <button class="link-text" type="button" data-nav="messages">查看更多</button>
          </div>
          <div class="card news-ticker">
            <div class="news-scroll-viewport">
              <div class="news-scroll-track">${newsTrack}</div>
            </div>
          </div>
          <div class="section-head">
            <h2>政策优导</h2>
            <button class="link-text" type="button" data-nav="policy-guide">查看更多</button>
          </div>
          <div class="policy-row">${policyCards}</div>
          <div class="section-head">
            <h2>余企互动</h2>
            <button class="hot-toggle" type="button" data-action="hot-toggle">热门 ▾</button>
          </div>
          ${feeds}
        </div>`;
    },

    hall() {
      const b = MOCK.hallBanner;
      const banner = `
        <section class="hall-banner hall-banner--secondary" aria-label="服务大厅">
          <div class="hall-banner-media" style="background-image:url('${b.image}')">
            <div class="hall-banner-overlay"></div>
            <div class="hall-banner-content">
              <span class="hall-banner-eyebrow">${b.eyebrow}</span>
              <h2 class="hall-banner-title">${b.title}</h2>
              <p class="hall-banner-desc">${b.subtitle}</p>
            </div>
          </div>
        </section>`;

      return `
        <div class="page page-hall">
          ${banner}
        <div class="menu-grid">
          <button class="menu-card highlight" type="button" data-nav="policy-guide">
            <div class="menu-icon-wrap"><span class="menu-icon">📋</span></div>
            <h3>政策优导</h3>
            <p>读懂政策 · 引导办事</p>
          </button>
          <button class="menu-card" type="button" data-nav="appeal">
            <div class="menu-icon-wrap"><span class="menu-icon">📝</span></div>
            <h3>企业诉求</h3>
            <p>提交与跟踪诉求</p>
          </button>
          <button class="menu-card" type="button" data-nav="assist">
            <div class="menu-icon-wrap"><span class="menu-icon">🤝</span></div>
            <h3>助企互动</h3>
            <p>预约办事 · 政企互动</p>
          </button>
          <button class="menu-card" type="button" data-nav="activities">
            <div class="menu-icon-wrap"><span class="menu-icon">🎯</span></div>
            <h3>活动中心</h3>
            <p>活动报名与资讯</p>
          </button>
        </div>
        </div>`;
    },

    'policy-guide'() {
      const list =
        state.policySeg === 'award'
          ? MOCK.awardPolicies
              .map(
                (p) => `
            <div class="list-cell" data-nav="policy-${p.id}">
              <div>
                <strong>${p.name}</strong><br/>
                <small>${tags(p.validity, p.status)} ${p.dept}</small>
              </div>
              <span class="chevron">›</span>
            </div>`
              )
              .join('')
          : MOCK.projectPolicies
              .map(
                (p) => `
            <div class="list-cell" data-nav="${p.id === 'opc' ? 'policy-opc-hub' : p.id === 'cpc' ? 'policy-cpc' : 'policy-ai'}">
              <span>${p.name}</span>
              <span class="chevron">›</span>
            </div>`
              )
              .join('');

      return `
        ${navBar('政策优导')}
        <p style="padding:0 16px 8px;font-size:13px;color:#8c8c8c">读懂政策 · 引导办事（非政策宣导）</p>
        <div class="segments">
          <button class="seg-btn ${state.policySeg === 'award' ? 'active' : ''}" type="button" data-seg="award">奖补类</button>
          <button class="seg-btn ${state.policySeg === 'project' ? 'active' : ''}" type="button" data-seg="project">项目类</button>
        </div>
        ${list}`;
    },

    'policy-cmmi'() {
      return policyDetailScreen('cmmi', true);
    },
    'policy-dcmm'() {
      const h = MOCK.dcmmHub;
      const list = MOCK.dcmmPolicyList
        .map(
          (p) => `
        <div class="policy-item-card">
          <button type="button" class="policy-item-name" data-dcmm-detail="${p.detailKey}">${p.name}</button>
          <div class="policy-item-meta">
            <span class="tag ${p.statusClass}">${p.status}</span>
            <span class="policy-item-dept">牵头部门：${p.dept}</span>
          </div>
        </div>`
        )
        .join('');
      return `
        ${navBar(h.title)}
        <div class="page-pad page-with-sticky">
          <h2 class="hub-page-title">${h.title}</h2>
          <p class="policy-content hub-intro">${h.intro}</p>
          <div class="policy-card-list">${list}</div>
        </div>
        <div class="btn-sticky">
          <button class="btn-primary" type="button" data-nav="policy-plan" style="width:100%;margin:0">立即认定</button>
        </div>`;
    },

    'policy-dcmm-item'() {
      const key = state.dcmmDetailKey || 'dcmm-1';
      return policyDetailScreen(key, false);
    },
    'policy-ai'() {
      return policyDetailScreen('ai', false);
    },
    'policy-cpc'() {
      return policyDetailScreen('cpc', false);
    },

    'policy-plan'() {
      const plans = MOCK.plans
        .map(
          (p) => `
        <div class="plan-card ${state.selectedPlan === p.id ? 'selected' : ''}" data-plan="${p.id}">
          <h4>${p.name} ${p.recommend ? '<span class="tag tag-green">推荐</span>' : ''}</h4>
          <p>${p.desc}</p>
        </div>`
        )
        .join('');
      return `
        ${navBar('选择服务方案')}
        <div class="page-pad">${plans}</div>
        <button class="btn-primary" type="button" data-action="confirm-plan">确认选择</button>`;
    },

    'policy-opc-hub'() {
      return `
        ${navBar('OPC政策')}
        <div class="list-cell" data-nav="policy-opc-list"><span>政策原文</span><span class="chevron">›</span></div>
        <div class="list-cell" data-nav="policy-incubation"><span>孵化空间</span><span class="chevron">›</span></div>`;
    },

    'policy-opc-list'() {
      const list = MOCK.opcPolicies
        .map(
          (p) => `
        <div class="card" style="margin:12px 16px;cursor:pointer" data-nav="policy-opc-detail" data-opc-id="${p.id}">
          <h4>${p.name}</h4>
          <p class="policy-meta" style="margin-top:8px">${tags(p.validity, '申报中')}<br/>牵头部门：${p.dept}<br/>${p.content.slice(0, 28)}…</p>
          <span class="link-text">查看详情 ›</span>
        </div>`
        )
        .join('');
      return `${navBar('政策原文')}${list}`;
    },

    'policy-opc-detail'() {
      const p = MOCK.opcPolicies.find((x) => x.id === state.opcPolicyId) || MOCK.opcPolicies[0];
      return `
        ${navBar(p.name)}
        <div class="page-pad">
          <div class="card">
            <div class="detail-row"><span class="label">政策时效</span><span class="value">${p.validity}</span></div>
            <div class="detail-row"><span class="label">牵头部门</span><span class="value">${p.dept}</span></div>
            <div class="detail-row"><span class="label">联系电话</span><span class="value"><a href="tel:${p.phone}">${p.phone}</a></span></div>
            <p class="policy-content">${p.content}</p>
          </div>
        </div>`;
    },

    'policy-incubation'() {
      const list = MOCK.incubation
        .map(
          (s) => `
        <div class="card" style="margin:12px 16px">
          <h4>${s.name}</h4>
          <p class="policy-meta">${s.floor} · ${s.desc}</p>
          <button class="link-text" type="button" data-nav="incubation-detail" data-inc-id="${s.id}">查看详情</button>
        </div>`
        )
        .join('');
      return `${navBar('孵化空间')}${list}`;
    },

    'incubation-detail'() {
      const s = MOCK.incubation.find((x) => x.id === state.incubationId) || MOCK.incubation[0];
      return `
        ${navBar('场地详情')}
        <div class="page-pad">
          <div class="card">
            <h3 style="margin-bottom:12px">${s.name}</h3>
            <div class="detail-row"><span class="label">地址</span><span class="value">${s.addr}</span></div>
            <div class="detail-row"><span class="label">楼层</span><span class="value">${s.floor}</span></div>
            <div class="detail-row"><span class="label">面积</span><span class="value">${s.area}</span></div>
            <div class="detail-row"><span class="label">租金</span><span class="value">${s.price}</span></div>
            <div class="detail-row"><span class="label">电话</span><span class="value"><a href="tel:${s.phone}">${s.phone}</a></span></div>
            <p class="policy-content">${s.desc}</p>
          </div>
          <button class="btn-primary" type="button" data-action="book-space" style="width:100%">预约看场地</button>
        </div>`;
    },

    appeal() {
      const list = MOCK.appeals
        .map(
          (a) => `
        <div class="card" style="margin:12px 16px;cursor:pointer" data-nav="appeal-detail" data-appeal-id="${a.id}">
          <div style="display:flex;justify-content:space-between">
            <strong>${a.title}</strong>
            <span class="tag ${a.statusClass}">${a.status}</span>
          </div>
          <p style="font-size:12px;color:#8c8c8c;margin-top:8px">${a.date}</p>
        </div>`
        )
        .join('');
      return `
        ${navBar('企业诉求')}
        <div class="page-pad">
          <button class="btn-primary" type="button" data-nav="appeal-form" style="width:100%;margin:0 0 16px">提交诉求</button>
          ${list}
        </div>`;
    },

    assist() {
      return `
        ${navBar('助企互动')}
        <div class="list-cell" data-nav="appoint-menu"><span>预约办事</span><span class="chevron">›</span></div>
        <div class="list-cell" data-nav="gov-interact"><span>政企互动</span><span class="chevron">›</span></div>`;
    },

    'appoint-menu'() {
      return `
        ${navBar('预约办事')}
        <div class="list-cell" data-nav="appoint-hall-form"><span>大厅窗口预约</span><span class="chevron">›</span></div>
        <div class="list-cell" data-nav="appoint-home-form"><span>上门服务预约</span><span class="chevron">›</span></div>
        <div class="list-cell" data-nav="appoint-nearby"><span>就近选址经办</span><span class="chevron">›</span></div>
        <div class="list-cell" data-nav="appoint-idle"><span>闲置自备填写</span><span class="chevron">›</span></div>`;
    },

    'appoint-hall-form'() {
      return `
        ${navBar('发起预约')}
        <div class="page-pad">
          <div class="form-group"><label>服务事项</label><select><option>社保</option><option>市民卡</option></select></div>
          <div class="form-group"><label>预约日期</label><input type="date" value="2026-05-20" /></div>
          <div class="form-group"><label>时间段</label><select><option>14:00-15:00</option></select></div>
          <div class="form-group"><label>预约人</label><input value="张三" /></div>
          <div class="form-group"><label>手机号</label><input value="13800001234" /></div>
          <button class="btn-primary" type="button" data-nav="appoint-hall-list" style="width:100%">提交预约</button>
          <button class="link-text" type="button" data-nav="appoint-hall-list" style="display:block;text-align:center;margin-top:16px">我的预约</button>
        </div>`;
    },

    'appoint-hall-list'() {
      const list = MOCK.hallAppointments
        .map(
          (a) => `
        <div class="card" style="margin:12px 16px">
          <strong>${a.item}</strong> <span class="tag ${a.statusClass}">${a.status}</span>
          <p class="policy-meta">${a.time}<br/>签到人：${a.signer}</p>
        </div>`
        )
        .join('');
      return `${navBar('我的预约')}${list}`;
    },

    'appoint-home-form'() {
      const themes = ['公积金', '市民卡', '户籍', '社保', '税务'];
      const chips = themes
        .map((t) => `<button type="button" class="chip ${state.homeTheme === t ? 'active' : ''}" data-theme="${t}">${t}</button>`)
        .join('');
      return `
        ${navBar('上门服务预约')}
        <div class="page-pad">
          <div class="form-group"><label>主题</label><div class="chips">${chips}</div></div>
          <div class="form-group"><label>期望效果</label><textarea rows="3" placeholder="请描述您的需求"></textarea></div>
          <div class="form-group"><label>联系人</label><input value="张三" /></div>
          <div class="form-group"><label>电话</label><input value="13800001234" /></div>
          <div class="form-group"><label>地址 📍</label><input value="余杭区文一西路969号" /></div>
          <button class="btn-primary" type="button" data-nav="appoint-home-history" style="width:100%">提交</button>
        </div>`;
    },

    'appoint-home-history'() {
      const list = MOCK.homeOrders
        .map(
          (o) => `
        <div class="card" style="margin:12px 16px">
          <strong>${o.theme}</strong> <span class="tag ${o.statusClass}">${o.status}</span>
          <p class="policy-meta">发起 ${o.start} · 完成 ${o.end}</p>
        </div>`
        )
        .join('');
      return `${navBar('接单历史')}${list}`;
    },

    'gov-interact'() {
      const events = MOCK.events
        .map(
          (e) => `
        <div class="card" style="margin:12px 16px">
          <h4>${e.title}</h4>
          <p class="policy-meta">${e.date} · ${e.place}</p>
          <button class="btn-primary" type="button" data-nav="event-detail" data-event-id="${e.id}" style="width:100%;margin:12px 0 0">报名</button>
        </div>`
        )
        .join('');
      return `
        ${navBar('政企互动')}
        <p style="padding:12px 16px 0;font-weight:600">座谈会报名</p>
        ${events}
        <div class="list-cell" style="margin-top:12px" data-nav="feedback"><span>企业意见反馈</span><span class="chevron">›</span></div>`;
    },

    activities() {
      const list = MOCK.activities
        .map(
          (a) => `
        <div class="card" style="margin:12px 16px;cursor:pointer" data-nav="activity-detail" data-activity-id="${a.id}">
          <span class="tag tag-green">报名中</span>
          <h4 style="margin-top:8px">${a.title}</h4>
          <p class="policy-meta">${a.date} · ${a.place}</p>
          <span class="link-text">查看详情 ›</span>
        </div>`
        )
        .join('');
      return `${navBar('活动中心')}${list}`;
    },


    ai() {
      const ai = MOCK.aiAssistant;
      const urgentCount = ai.alerts.filter((a) => a.level === 'urgent' || a.level === 'warn').length;
      const alerts = ai.alerts.map((a) => aiAlertCardHtml(a)).join('');
      const caps = ai.capabilities
        .map(
          (c) => `
        <button type="button" class="ai-cap-item" data-nav="${c.nav}">
          <span class="ai-cap-icon">${c.icon}</span>
          <strong>${c.title}</strong>
          <small>${c.desc}</small>
        </button>`
        )
        .join('');
      const quickQs = ai.quickQuestions
        .map((q) => `<button type="button" class="chip ai-q-chip" data-ai-q="${q}">${q}</button>`)
        .join('');

      return `
        <div class="page page-ai">
          <section class="card ai-hero">
            <div class="ai-hero-top">
              <div class="ai-avatar">🤖</div>
              <div class="ai-hero-text">
                <h2>${ai.name} <span class="ai-badge">企业专属</span></h2>
                <p class="ai-company">${MOCK.company}</p>
                <p class="ai-tagline">${ai.tagline}</p>
              </div>
            </div>
            <p class="ai-greeting">${ai.greeting}</p>
            <div class="ai-hero-stats">
              <span><strong>${urgentCount}</strong> 项待关注</span>
              <span><strong>${ai.capabilities.length}</strong> 类服务能力</span>
            </div>
            <button type="button" class="link-text" data-nav="ai-new" style="margin-top:10px">新办企业办事专题 ›</button>
          </section>

          <div class="ai-section">
            <div class="section-head">
              <h2>智能提醒</h2>
              ${urgentCount ? `<span class="badge">${urgentCount}</span>` : ''}
            </div>
            ${alerts}
          </div>

          <div class="ai-section">
            <div class="section-head"><h2>全能助手能力</h2></div>
            <div class="ai-cap-grid">${caps}</div>
          </div>

          <div class="ai-section ai-section-last">
            <div class="section-head"><h2>快捷提问</h2></div>
            <div class="chips ai-quick-chips">${quickQs}</div>
          </div>

          <div class="ai-input-bar">
            <input type="text" class="ai-input" placeholder="问我任何问题，如：年检材料清单" data-ai-input />
            <button type="button" class="ai-send-btn" data-action="ai-send">发送</button>
          </div>
        </div>`;
    },

    'ai-chat'() {
      const ai = MOCK.aiAssistant;
      const q = state.aiChatQ || '您好';
      const reply = ai.replies[q] || ai.replies.default;
      return `
        ${navBar('对话')}
        <div class="page-pad page-ai-chat">
          <div class="chat-bubble user">${q}</div>
          <div class="chat-bubble bot">${reply}</div>
          <div class="ai-chat-actions">
            <button type="button" class="btn-secondary" data-nav="policy-guide">查看政策优导</button>
            <button type="button" class="btn-secondary" data-nav="appoint-hall-form">预约办事</button>
            <button type="button" class="btn-secondary" data-nav="todos">查看待办</button>
          </div>
          <div class="ai-input-bar ai-input-bar-inline">
            <input type="text" class="ai-input" placeholder="继续提问…" data-ai-input />
            <button type="button" class="ai-send-btn" data-action="ai-send">发送</button>
          </div>
        </div>`;
    },

    'ai-alert-detail'() {
      const a = MOCK.aiAssistant.alerts.find((x) => x.id === state.aiAlertId) || MOCK.aiAssistant.alerts[0];
      const steps = (a.steps || []).map((s) => `<li>${s}</li>`).join('');
      const navBtn = a.nav
        ? `<button class="btn-primary" type="button" data-nav="${a.nav}" style="width:100%;margin-top:16px">${a.btn}</button>`
        : `<button class="btn-primary" type="button" data-action="ai-alert-dismiss" style="width:100%;margin-top:16px">${a.btn}</button>`;
      return `
        ${navBar('提醒详情')}
        <div class="page-pad">
          <div class="card ai-alert-detail-card ${aiAlertLevelClass(a.level)}">
            <div class="ai-alert-head">
              <span class="ai-alert-level">${aiAlertLevelLabel(a.level)}</span>
              <span class="ai-alert-cat">${a.category}</span>
            </div>
            <h3 style="margin:12px 0 8px">${a.title}</h3>
            <p class="policy-meta">${a.time} · ${a.due || ''}</p>
            <p class="policy-content" style="margin-top:12px">${a.desc}</p>
          </div>
          <h4 style="margin:20px 0 10px;font-size:15px">办理建议</h4>
          <ol class="ai-steps">${steps}</ol>
          ${navBtn}
        </div>`;
    },

    'ai-new'() {
      return `
        ${navBar('新办企业专题')}
        <div class="page-pad">
          <div class="chat-bubble bot">企小助为新办企业梳理办事路径，完成登记后将自动开启年检、税务等智能提醒：</div>
          <div class="list-cell" data-nav="policy-guide">工商注册与开办指引 <span class="chevron">›</span></div>
          <div class="list-cell" data-nav="policy-guide">经营许可办理 <span class="chevron">›</span></div>
          <div class="list-cell" data-nav="appoint-menu">首办预约办事 <span class="chevron">›</span>
          <button class="btn-primary" type="button" data-nav="ai" style="width:100%;margin-top:16px">返回企业助手首页</button>
        </div>`;
    },

    mutual() {
      const filtered = getFilteredFeeds();
      const sortBtns = ['最新', '最热']
        .map(
          (s) =>
            `<button type="button" class="seg-btn ${state.mutualSort === s ? 'active' : ''}" data-mutual-sort="${s}">${s}</button>`
        )
        .join('');
      const typeChips = MOCK.feedTypes
        .map(
          (t) =>
            `<button type="button" class="mutual-type-chip ${state.mutualType === t ? 'active' : ''}" data-mutual-type="${t}">${t}</button>`
        )
        .join('');
      const list =
        filtered.length > 0
          ? filtered.map((f) => feedCardHtml(f)).join('')
          : '<p class="empty-tip">暂无该分类帖子，换个条件试试</p>';

      return `
        <div class="page page-mutual">
          <div class="mutual-toolbar">
            <div class="segments mutual-sort">${sortBtns}</div>
            <div class="mutual-type-row">${typeChips}</div>
            <p class="mutual-count">共 ${filtered.length} 条 · ${state.mutualSort}排序</p>
          </div>
          <div class="mutual-feed-list">${list}</div>
          <button class="fab" type="button" data-nav="mutual-publish" aria-label="发帖">+</button>
        </div>`;
    },

    'mutual-detail'() {
      const f = MOCK.feeds.find((x) => x.id === state.feedDetail) || MOCK.feeds[0];
      const liked = state.likedPosts.includes(f.id);
      const likeCount = f.likes + (liked ? 1 : 0);
      const hotBadge = f.hot ? '<span class="feed-badge feed-badge-hot">热</span>' : '';
      return `
        ${navBar('帖子详情')}
        <div class="page-pad mutual-detail">
          <div class="feed-detail-head">
            <div class="feed-tags">${feedTypeTag(f.type)}${hotBadge}</div>
            <h3 class="feed-detail-title">${f.title}</h3>
            <div class="feed-head">
              <div class="avatar">企</div>
              <div class="feed-head-meta">
                <span class="feed-company">${f.company}</span>
                <span class="feed-time">${f.time}</span>
              </div>
            </div>
          </div>
          <p class="feed-detail-body">${f.body || ''}</p>
          <div class="feed-stats feed-stats-bar">
            <span>👁 ${f.views}</span>
            <button type="button" class="feed-like-btn ${liked ? 'active' : ''}" data-action="like-feed" data-id="${f.id}">👍 ${likeCount}</button>
            <span>💬 ${f.comments}</span>
          </div>
          <p class="mutual-comment-title">评论 ${f.comments}</p>
          <div class="card mutual-comment"><p>杭州绿禾贸易：很有参考价值！</p></div>
          <input class="mutual-comment-input" placeholder="写评论…" />
        </div>`;
    },

    'mutual-publish'() {
      const publishTypes = MOCK.feedTypes.filter((t) => t !== '全部');
      const typeChips = publishTypes
        .map(
          (t) =>
            `<button type="button" class="chip ${state.publishType === t ? 'active' : ''}" data-publish-type="${t}">${t}</button>`
        )
        .join('');
      return `
        ${navBar('我要发布')}
        <div class="page-pad">
          <div class="form-group"><label>内容类型</label><div class="chips mutual-publish-types">${typeChips}</div></div>
          <div class="form-group"><label>标题</label><input placeholder="请输入标题" /></div>
          <div class="form-group"><label>正文</label><textarea rows="6" placeholder="分享您的经验或需求"></textarea></div>
          <div class="form-group"><label>图片</label><div class="upload-placeholder">+ 上传图片</div></div>
          <button class="btn-primary" type="button" data-action="publish-feed" style="width:100%">发布</button>
        </div>`;
    },

    profile() {
      const todoPending = MOCK.todos.filter((t) => t.status === '待处理').length;
      const auditPending = MOCK.audits.length;

      return `
        <div class="page page-profile">
          <header class="profile-header profile-header--integrated">
            <div class="profile-header-user">
              <div class="avatar profile-header-avatar">张</div>
              <div class="profile-header-info">
                <h2 class="profile-header-name">${MOCK.agent}</h2>
                <button type="button" class="profile-header-enterprise" data-nav="companies">
                  <span class="profile-header-enterprise-name">${MOCK.company}</span>
                  <span class="profile-header-switch">切换 ›</span>
                </button>
              </div>
            </div>
            <div class="profile-header-quick">
              <button type="button" class="profile-header-quick-item" data-nav="audit">
                <span class="profile-header-quick-label">用户审核</span>
                ${auditPending ? `<span class="badge badge-light">${auditPending}</span>` : ''}
              </button>
              <button type="button" class="profile-header-quick-item" data-nav="agents">
                <span class="profile-header-quick-label">经办人列表</span>
                <span class="chevron">›</span>
              </button>
            </div>
          </header>
          <div class="profile-menu">
            <button type="button" class="profile-todo-banner" data-nav="todos">
              <span class="profile-todo-icon" aria-hidden="true">📋</span>
              <div class="profile-todo-text">
                <strong>审批待办</strong>
                <span>${todoPending} 项待处理 · 年检、经办人审核等</span>
              </div>
              <span class="profile-todo-action">去处理</span>
            </button>
            <section class="profile-section">
              <p class="menu-group-title">消息与设置</p>
              <div class="card profile-settings-card">
                <button type="button" class="profile-settings-row" data-nav="messages">
                  <span>消息中心</span><span class="chevron">›</span>
                </button>
                <div class="profile-settings-divider" aria-hidden="true"></div>
                <button type="button" class="profile-settings-row" data-nav="account-settings">
                  <span>账号设置</span><span class="chevron">›</span>
                </button>
                <div class="profile-settings-divider" aria-hidden="true"></div>
                <button type="button" class="profile-settings-row" data-nav="settings">
                  <span>清除缓存 / 字体大小</span><span class="chevron">›</span>
                </button>
              </div>
            </section>
          </div>
        </div>`;
    },

    messages() {
      const list = filterMessages()
        .map(
          (m) => `
        <div class="msg-item" data-nav="message-detail" data-msg-id="${m.id}">
          ${m.unread ? '🔴 ' : ''}[${m.type}] ${m.title}
          <br/><small style="color:#8c8c8c">${m.time}</small>
        </div>`
        )
        .join('');
      return `${navBar('消息中心')}${messageTabsHtml()}${list}`;
    },

    agents() {
      const rows = MOCK.agents
        .map((a) => `<tr><td>${a.name}</td><td>${a.phone}</td><td>${a.status}</td></tr>`)
        .join('');
      return `
        ${navBar('经办人列表')}
        <div class="page-pad">
          <table style="width:100%;background:#fff;border-radius:12px;font-size:14px">
            <tr style="background:#fafafa"><th style="padding:10px">姓名</th><th>电话</th><th>状态</th></tr>
            ${rows}
          </table>
          <button class="btn-primary" type="button" data-nav="invite-agent">邀请经办人</button>
        </div>`;
    },

    audit() {
      const cards = MOCK.audits
        .map(
          (a) => `
        <div class="card" style="margin:12px 16px">
          <strong>${a.name}</strong>
          <p class="policy-meta">${a.apply} · ${a.phone}</p>
          <div style="display:flex;gap:12px;margin-top:12px">
            <button class="btn-primary" style="flex:1;margin:0">通过</button>
            <button class="btn-primary" style="flex:1;margin:0;background:#fff;color:#1677ff;border:1px solid #1677ff">驳回</button>
          </div>
        </div>`
        )
        .join('');
      return `${navBar('用户审核')}${cards}`;
    },

    'appeal-form'() {
      return `
        ${navBar('提交诉求')}
        <div class="page-pad">
          <div class="form-group"><label>诉求类型</label><select><option>政策咨询</option><option>办事困难</option><option>其他</option></select></div>
          <div class="form-group"><label>标题</label><input placeholder="请输入诉求标题" /></div>
          <div class="form-group"><label>详细描述</label><textarea rows="5"></textarea></div>
          <div class="form-group"><label>联系人</label><input value="${MOCK.agent}" /></div>
          <button class="btn-primary" type="button" data-action="submit-appeal" style="width:100%">提交</button>
        </div>`;
    },

    'appeal-detail'() {
      const a = MOCK.appeals.find((x) => x.id === state.appealId) || MOCK.appeals[0];
      return `
        ${navBar('诉求详情')}
        <div class="page-pad"><div class="card">
          <h3>${a.title}</h3> <span class="tag ${a.statusClass}">${a.status}</span>
          <p class="policy-meta">${a.date}</p>
          <p class="policy-content">${a.content}</p>
          ${a.reply ? `<p class="policy-content" style="margin-top:12px"><strong>回复：</strong>${a.reply}</p>` : '<p class="policy-meta">暂无回复</p>'}
        </div></div>`;
    },

    'appoint-nearby'() {
      const list = MOCK.nearbySites.map((s) => `
        <div class="card" style="margin:12px 16px">
          <h4>${s.name} <span class="tag tag-blue">${s.distance}</span></h4>
          <p class="policy-meta">${s.addr}<br/>${s.hours}</p>
          <button class="btn-primary" data-action="nav-map" style="width:100%;margin-top:12px">导航前往</button>
        </div>`).join('');
      return `${navBar('就近选址经办')}${list}`;
    },

    'appoint-idle'() {
      return `
        ${navBar('闲置自备填写')}
        <div class="page-pad">
          <div class="form-group"><label>物品名称</label><input placeholder="办公桌椅等" /></div>
          <div class="form-group"><label>数量</label><input /></div>
          <div class="form-group"><label>描述</label><textarea rows="4"></textarea></div>
          <button class="btn-primary" data-action="submit-idle" style="width:100%">发布闲置</button>
        </div>`;
    },

    feedback() {
      return `
        ${navBar('企业意见反馈')}
        <div class="page-pad">
          <div class="form-group"><label>反馈内容</label><textarea rows="6"></textarea></div>
          <button class="btn-primary" data-action="submit-feedback" style="width:100%">提交</button>
          <button class="link-text" data-nav="feedback-history" style="display:block;text-align:center;margin-top:16px">历史反馈</button>
        </div>`;
    },

    'feedback-history'() {
      const list = MOCK.feedbacks.map((f) => `
        <div class="card" style="margin:12px 16px"><strong>${f.title}</strong> <span class="tag ${f.statusClass}">${f.status}</span>
        <p class="policy-meta">${f.date}</p></div>`).join('');
      return `${navBar('历史反馈')}${list}`;
    },

    'event-detail'() {
      const e = MOCK.events.find((x) => x.id === state.eventId) || MOCK.events[0];
      return `
        ${navBar('座谈会报名')}
        <div class="page-pad"><div class="card"><h3>${e.title}</h3>
        <p class="policy-meta">${e.date} · ${e.place}</p><p class="policy-content">${e.desc}</p>
        <p class="policy-meta">已报名 ${e.enrolled}/${e.quota}</p></div>
        <button class="btn-primary" data-action="signup-event" style="width:100%;margin-top:16px">确认报名</button></div>`;
    },

    'activity-detail'() {
      const a = MOCK.activities.find((x) => x.id === state.activityId) || MOCK.activities[0];
      return `
        ${navBar('活动详情')}
        <div class="page-pad"><div class="card"><h3>${a.title}</h3>
        <p class="policy-meta">${a.date} · ${a.place}</p><p class="policy-content">${a.desc}</p></div>
        <button class="btn-primary" data-action="signup-activity" style="width:100%;margin-top:16px">立即报名</button></div>`;
    },

    'message-detail'() {
      const m = MOCK.messages.find((x) => x.id === state.messageId) || MOCK.messages[0];
      return `${navBar('消息详情')}<div class="page-pad"><div class="card">
        <span class="tag tag-blue">[${m.type}]</span><h3 style="margin:12px 0">${m.title}</h3>
        <p class="policy-meta">${m.time}</p><p class="policy-content">${m.body}</p></div></div>`;
    },

    'account-settings'() {
      return `${navBar('账号设置')}<div class="page-pad">
        <div class="form-group"><label>手机号</label><input value="138****1234" /></div>
        <button class="btn-primary" data-action="save-account" style="width:100%">保存</button>
        <button class="link-text" data-action="logout" style="display:block;text-align:center;margin-top:24px;color:#ff4d4f">退出登录</button></div>`;
    },

    todos() {
      const list = MOCK.todos.map((t) => `
        <div class="card list-cell" data-nav="todo-detail" data-todo-id="${t.id}" style="margin:12px 16px">
          <div><strong>${t.title}</strong> <span class="tag ${t.statusClass}">${t.status}</span>
          <p class="policy-meta">${t.desc}</p></div><span class="chevron">›</span></div>`).join('');
      return `${navBar('审批待办')}${list}`;
    },

    'todo-detail'() {
      const t = MOCK.todos.find((x) => x.id === state.todoId) || MOCK.todos[0];
      const link = t.title.includes('经办人') ? 'audit' : null;
      return `${navBar('待办详情')}<div class="page-pad"><div class="card"><h3>${t.title}</h3>
        <p class="policy-content">${t.desc}</p></div>
        ${link ? `<button class="btn-primary" data-nav="${link}" style="width:100%;margin-top:16px">去处理</button>` : `<button class="btn-primary" data-action="handle-todo" style="width:100%;margin-top:16px">标记已处理</button>`}
        </div>`;
    },

    settings() {
      const sizes = ['小', '标准', '大'];
      const chips = sizes.map((s) => `<button class="chip ${state.fontSize === s ? 'active' : ''}" data-font="${s}">${s}</button>`).join('');
      return `${navBar('设置')}<div class="page-pad"><div class="form-group"><label>字体</label><div class="chips">${chips}</div></div>
        <button class="btn-primary" data-action="clear-cache" style="width:100%">清除缓存</button></div>`;
    },

    'invite-agent'() {
      return `${navBar('邀请经办人')}<div class="page-pad">
        <div class="form-group"><label>姓名</label><input /></div>
        <div class="form-group"><label>手机</label><input /></div>
        <button class="btn-primary" data-action="send-invite" style="width:100%">发送邀请</button></div>`;
    },

    'ai-existing'() {
      return `${navBar('AI企业管家')}<div class="page-pad">
        <div class="chat-bubble bot">欢迎回来，推荐服务：</div>
        <div class="list-cell" data-nav="policy-guide">政策优导 <span class="chevron">›</span></div>
        <div class="list-cell" data-nav="appoint-menu">预约办事 <span class="chevron">›</span></div></div>`;
    },

    'plan-success'() {
      return `<div class="page success-page">
        <div class="success-icon">✓</div>
        <h2>提交成功</h2>
        <p style="color:#64748b;margin-top:8px">已选择服务方案${state.selectedPlan || ''}，顾问将尽快联系您</p>
        <button class="btn-primary" data-nav="home" style="width:80%;margin-top:32px">返回首页</button>
      </div>`;
    },

    companies() {
      const list = MOCK.companies
        .map((c) => `<div class="list-cell" data-action="switch-company" data-company="${c}">${c} ${c === MOCK.company ? '✓' : ''}</div>`)
        .join('');
      return `${navBar('我的企业')}${list}`;
    },
  };

  function policyDetailScreen(key, showApply) {
    const p = POLICY_DETAIL[key];
    if (!p) {
      return `${navBar('政策详情')}<div class="page-pad"><p class="empty-tip">暂无政策详情</p></div>`;
    }
    return `
      ${navBar(p.title)}
      <div class="page-pad">
        <h3 style="margin-bottom:12px">政策原文</h3>
        <div class="card">
          <div class="detail-row"><span class="label">政策时效</span><span class="value">${p.validity}</span></div>
          <div class="detail-row"><span class="label">牵头部门</span><span class="value">${p.dept}</span></div>
          <div class="detail-row"><span class="label">联系电话</span><span class="value"><a href="tel:${p.phone}">${p.phone}</a></span></div>
          <p class="policy-content">${p.content}</p>
        </div>
      </div>
      ${
        showApply
          ? `<div class="btn-sticky"><button class="btn-primary" type="button" data-nav="policy-plan" style="width:100%;margin:0">立即认定</button></div>`
          : ''
      }`;
  }

  function render(route) {
    clearHeroTimer();
    if (!state.loggedIn && route !== 'login') {
      route = 'login';
      location.hash = '#/login';
    }

    if (route === 'ai-existing') {
      route = 'ai';
    }

    if (route.startsWith('mutual-detail')) {
      const id = parseInt(route.split('-').pop(), 10);
      if (!isNaN(id)) state.feedDetail = id;
      route = 'mutual-detail';
    }

    setStatusTitle(route);

    const fn = screens[route] || screens.home;
    try {
      app.innerHTML = typeof fn === 'function' ? fn() : fn;
    } catch (err) {
      console.error('render error:', route, err);
      app.innerHTML = `${navBar('提示')}
        <div class="page-pad">
          <p class="empty-tip">页面加载失败，请返回首页重试</p>
          <button class="btn-primary" type="button" data-nav="home" style="width:100%;margin-top:16px">返回首页</button>
        </div>`;
    }
    renderTabBar(route);

    const shell = document.getElementById('phone-shell');
    if (!shell) return;
    const tabRoutes = ['home', 'hall', 'ai', 'mutual', 'profile'];
    shell.classList.toggle('shell-inner', !tabRoutes.includes(route) && route !== 'login');

    bindCommon();
    bindHeroCarousel();

    document.querySelectorAll('[data-mutual-sort]').forEach((el) => {
      el.onclick = () => {
        state.mutualSort = el.dataset.mutualSort;
        render('mutual');
      };
    });

    document.querySelectorAll('[data-mutual-type]').forEach((el) => {
      el.onclick = () => {
        state.mutualType = el.dataset.mutualType;
        render('mutual');
      };
    });

    document.querySelectorAll('[data-publish-type]').forEach((el) => {
      el.onclick = () => {
        state.publishType = el.dataset.publishType;
        render('mutual-publish');
      };
    });

    document.querySelectorAll('[data-nav="ai-alert-detail"]').forEach((el) => {
      el.onclick = () => {
        state.aiAlertId = parseInt(el.dataset.alertId, 10);
        navigate('ai-alert-detail');
      };
    });

    document.querySelectorAll('[data-ai-q]').forEach((el) => {
      el.onclick = () => {
        state.aiChatQ = el.dataset.aiQ;
        navigate('ai-chat');
      };
    });

    document.querySelectorAll('[data-action="ai-send"]').forEach((btn) => {
      btn.onclick = () => {
        const input = btn.closest('.ai-input-bar')?.querySelector('[data-ai-input]');
        const q = (input?.value || '').trim();
        if (!q) return toast('请输入问题');
        state.aiChatQ = q;
        navigate('ai-chat');
      };
    });

    document.querySelector('[data-action="ai-alert-dismiss"]')?.addEventListener('click', () => {
      toast('已记录');
      navigate('ai');
    });

    document.querySelector('[data-action="like-feed"]')?.addEventListener('click', (e) => {
      const id = parseInt(e.currentTarget.dataset.id, 10);
      const idx = state.likedPosts.indexOf(id);
      if (idx >= 0) state.likedPosts.splice(idx, 1);
      else state.likedPosts.push(id);
      sessionStorage.setItem('demo_likes', JSON.stringify(state.likedPosts));
      render('mutual-detail');
    });

    document.querySelector('[data-action="publish-feed"]')?.addEventListener('click', () => {
      toast('发布成功');
      navigate('mutual');
    });

    document.querySelectorAll('[data-dcmm-detail]').forEach((el) => {
      el.onclick = (e) => {
        e.stopPropagation();
        state.dcmmDetailKey = el.dataset.dcmmDetail;
        navigate('policy-dcmm-item');
      };
    });

    document.querySelectorAll('[data-seg]').forEach((el) => {
      el.onclick = () => {
        state.policySeg = el.dataset.seg;
        render('policy-guide');
      };
    });

    document.querySelectorAll('[data-plan]').forEach((el) => {
      el.onclick = () => {
        state.selectedPlan = parseInt(el.dataset.plan, 10);
        render('policy-plan');
      };
    });

    document.querySelector('[data-action="confirm-plan"]')?.addEventListener('click', () => {
      if (!state.selectedPlan) return toast('请先选择服务方案');
      navigate('plan-success');
    });

    document.querySelectorAll('[data-theme]').forEach((el) => {
      el.onclick = () => {
        state.homeTheme = el.dataset.theme;
        render('appoint-home-form');
      };
    });

    document.querySelectorAll('[data-nav="mutual-detail"]').forEach((el) => {
      el.onclick = () => {
        state.feedDetail = parseInt(el.dataset.id, 10) || 1;
        navigate('mutual-detail');
      };
    });

    document.querySelectorAll('[data-opc-id]').forEach((el) => {
      el.onclick = () => {
        state.opcPolicyId = parseInt(el.dataset.opcId, 10);
        navigate('policy-opc-detail');
      };
    });

    document.querySelectorAll('[data-inc-id]').forEach((el) => {
      el.onclick = () => {
        state.incubationId = parseInt(el.dataset.incId, 10);
        navigate('incubation-detail');
      };
    });

    document.querySelectorAll('[data-appeal-id]').forEach((el) => {
      el.onclick = () => {
        state.appealId = parseInt(el.dataset.appealId, 10);
        navigate('appeal-detail');
      };
    });

    document.querySelectorAll('[data-event-id]').forEach((el) => {
      el.onclick = () => {
        state.eventId = parseInt(el.dataset.eventId, 10);
        navigate('event-detail');
      };
    });

    document.querySelectorAll('[data-activity-id]').forEach((el) => {
      el.onclick = () => {
        state.activityId = parseInt(el.dataset.activityId, 10);
        navigate('activity-detail');
      };
    });

    document.querySelectorAll('[data-msg-id]').forEach((el) => {
      el.onclick = () => {
        state.messageId = parseInt(el.dataset.msgId, 10);
        navigate('message-detail');
      };
    });

    document.querySelectorAll('[data-todo-id]').forEach((el) => {
      el.onclick = () => {
        state.todoId = parseInt(el.dataset.todoId, 10);
        navigate('todo-detail');
      };
    });

    document.querySelectorAll('[data-msg-tab]').forEach((el) => {
      el.onclick = () => {
        state.messageTab = el.dataset.msgTab;
        render('messages');
      };
    });

    document.querySelectorAll('[data-font]').forEach((el) => {
      el.onclick = () => {
        state.fontSize = el.dataset.font;
        sessionStorage.setItem('demo_font', state.fontSize);
        document.documentElement.style.fontSize = state.fontSize === '大' ? '18px' : state.fontSize === '小' ? '14px' : '16px';
        render('settings');
        toast('字体已切换为' + state.fontSize);
      };
    });

    document.querySelector('[data-action="send-code"]')?.addEventListener('click', () => toast('验证码已发送'));

    document.querySelector('[data-action="submit-appeal"]')?.addEventListener('click', () => {
      toast('诉求已提交');
      navigate('appeal');
    });

    document.querySelector('[data-action="submit-feedback"]')?.addEventListener('click', () => {
      toast('反馈已提交');
      navigate('feedback-history');
    });

    document.querySelector('[data-action="submit-idle"]')?.addEventListener('click', () => {
      toast('闲置信息已发布');
      navigate('mutual');
    });

    document.querySelector('[data-action="signup-event"]')?.addEventListener('click', () => toast('报名成功'));
    document.querySelector('[data-action="signup-activity"]')?.addEventListener('click', () => toast('活动报名成功'));
    document.querySelector('[data-action="book-space"]')?.addEventListener('click', () => toast('预约看场地申请已提交'));
    document.querySelector('[data-action="nav-map"]')?.addEventListener('click', () => toast('正在打开地图导航'));
    document.querySelector('[data-action="send-invite"]')?.addEventListener('click', () => toast('邀请已发送'));
    document.querySelector('[data-action="save-account"]')?.addEventListener('click', () => toast('保存成功'));
    document.querySelector('[data-action="handle-todo"]')?.addEventListener('click', () => {
      toast('已标记处理');
      navigate('todos');
    });
    document.querySelector('[data-action="clear-cache"]')?.addEventListener('click', () => toast('缓存已清除'));

    document.querySelector('[data-action="hot-toggle"]')?.addEventListener('click', () => {
      state.mutualSort = '最热';
      navigate('mutual');
    });

    document.querySelector('[data-action="logout"]')?.addEventListener('click', () => {
      state.loggedIn = false;
      sessionStorage.removeItem('demo_logged_in');
      navigate('login', { replace: true });
    });

    document.querySelectorAll('[data-action="switch-company"]').forEach((el) => {
      el.onclick = () => {
        MOCK.company = el.dataset.company;
        toast('已切换至 ' + MOCK.company);
        navigate('profile');
      };
    });

    app.style.fontSize = state.fontSize === '大' ? '18px' : state.fontSize === '小' ? '14px' : '16px';
  }

  // Initial route
  if (!location.hash) {
    location.hash = state.loggedIn ? '#/home' : '#/login';
  }
  render(getRoute());
})();
