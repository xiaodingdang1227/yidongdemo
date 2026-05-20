#!/usr/bin/env python3
"""Restore hall, ai, profile only (keep current mutual)."""
import re
from pathlib import Path

p = Path(__file__).parent / "js" / "app.js"
text = p.read_text(encoding="utf-8")

text = re.sub(
    r'(<article class="card ai-alert-card[^"]*" )(?:data-nav="ai-alert-detail" )+',
    r'\1data-nav="ai-alert-detail" ',
    text,
)

hall_new = r'''    hall() {
      const b = MOCK.hallBanner;
      const banner = `
        <section class="hall-banner hall-banner--secondary" aria-label="服务大厅">
          <div class="hall-banner-media" style="background-image:url('${b.image}')">
            <motion.div class="hall-banner-overlay"></div>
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
            <div class="menu-icon-wrap"><span class="menu-icon">📋</span></motion.div>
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
    },'''

hall_new = r'''    hall() {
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
    },'''

ai_block = r'''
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
              <motion.div class="ai-hero-text">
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
          <div class="list-cell" data-nav="appoint-menu">首办预约办事 <span class="chevron">›</span></motion.div>
          <button class="btn-primary" type="button" data-nav="ai" style="width:100%;margin-top:16px">返回企业助手首页</button>
        </div>`;
    },
'''
ai_block = ai_block.replace('<motion.div class="ai-hero-text">', '<div class="ai-hero-text">')
ai_block = ai_block.replace('</motion.div>\n          <button class="btn-primary" type="button" data-nav="ai"', '\n          <button class="btn-primary" type="button" data-nav="ai"')

profile_new = r'''    profile() {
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
    },'''

text, n0 = re.subn(
    r"    hall\(\) \{.*?    \},\n\n    'policy-guide'",
    hall_new + "\n\n    'policy-guide'",
    text,
    count=1,
    flags=re.S,
)
text, n1 = re.subn(
    r"    ai\(\) \{.*?    mutual\(\) \{",
    ai_block + "\n    mutual() {",
    text,
    count=1,
    flags=re.S,
)
text, n3 = re.subn(
    r"    profile\(\) \{.*?    \},\n\n    messages\(\)",
    profile_new + "\n\n    messages()",
    text,
    count=1,
    flags=re.S,
)

home_new = """      const feeds = [...MOCK.feeds]
        .sort((a, b) => b.likes + b.comments * 3 - (a.likes + a.comments * 3))
        .slice(0, 2)
        .map((f) => feedCardHtml(f))
        .join('');"""
text = re.sub(
    r"      const feeds = MOCK\.feeds[\s\S]*?\.join\(''\);",
    home_new,
    text,
    count=1,
)

if "render error:" not in text:
    text = text.replace(
        """    const fn = screens[route] || screens.home;
    app.innerHTML = typeof fn === 'function' ? fn() : fn;
    renderTabBar(route);

    const shell = document.getElementById('phone-shell');""",
        """    const fn = screens[route] || screens.home;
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
    if (!shell) return;""",
    )

old_send = """    document.querySelector('[data-action="ai-send"]')?.addEventListener('click', () => {
      const input = document.querySelector('[data-ai-input]');
      const q = (input?.value || '').trim();
      if (!q) return toast('请输入问题');
      state.aiChatQ = q;
      navigate('ai-chat');
    });"""
new_send = """    document.querySelectorAll('[data-action="ai-send"]').forEach((btn) => {
      btn.onclick = () => {
        const input = btn.closest('.ai-input-bar')?.querySelector('[data-ai-input]');
        const q = (input?.value || '').trim();
        if (!q) return toast('请输入问题');
        state.aiChatQ = q;
        navigate('ai-chat');
      };
    });"""
if old_send in text:
    text = text.replace(old_send, new_send)

text = text.replace("<motion.div", "<div").replace("</motion.div>", "</div>")

if 'data-nav="ai-alert-detail"' not in text.split("aiAlertCardHtml")[1][:800]:
    text = text.replace(
        'class="card ai-alert-card ${aiAlertLevelClass(a.level)}" data-alert-id',
        'class="card ai-alert-card ${aiAlertLevelClass(a.level)}" data-nav="ai-alert-detail" data-alert-id',
    )

print("hall", n0, "ai", n1, "profile", n3)
assert n0 == n1 == n3 == 1, (n0, n1, n3)
assert "hallBanners" not in text
assert "motion.div" not in text
assert "page-ai" in text and "profile-header--integrated" in text
assert "page-mutual" in text and "mutual-toolbar" in text
p.write_text(text, encoding="utf-8")
print("done")
