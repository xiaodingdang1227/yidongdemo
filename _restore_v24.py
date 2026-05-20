#!/usr/bin/env python3
import re
from pathlib import Path

p = Path("/Users/lala/enterprise-service-demo/js/app.js")
text = p.read_text(encoding="utf-8")

text = text.replace(
    'data-alert-id="${a.id}" role="button" tabindex="0"',
    'data-nav="ai-alert-detail" data-alert-id="${a.id}" role="button" tabindex="0"',
)

new_fc = """  function feedCardHtml(f) {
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
              </motion.div>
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
  }"""
new_fc = new_fc.replace("</motion.div>", "</motion.div>").replace("<motion.div", "<motion.div>")
new_fc = new_fc.replace("</motion.div>", "</div>")

text = re.sub(
    r"  function feedCardHtml\(f\) \{.*?\n  \}\n\n  function renderTabBar",
    new_fc + "\n\n  function renderTabBar",
    text,
    count=1,
    flags=re.S,
)
