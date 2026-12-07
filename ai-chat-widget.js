/*!
 * AI Chat Widget — zero-dependency embeddable chat UI
 * Works with any backend that speaks a simple JSON protocol,
 * or with OpenAI-compatible APIs directly (client-side, dev only).
 *
 * Usage:
 *   <script src="ai-chat-widget.js"></script>
 *   <script>
 *     AIChatWidget.init({
 *       title: "Support",
 *       greeting: "Hi! How can I help you today?",
 *       endpoint: "/api/chat",          // POST {messages:[...]} -> {reply:"..."}
 *       // OR use a built-in provider instead of endpoint:
 *       // provider: "openai", apiKey: "sk-...", model: "gpt-4o-mini"
 *     });
 *   </script>
 *
 * License: MIT
 */
(function (global) {
  "use strict";

  var DEFAULTS = {
    title: "Chat",
    subtitle: "We typically reply instantly",
    greeting: "Hi! How can I help you today?",
    placeholder: "Type a message…",
    accent: "#38bdf8",
    accent2: "#818cf8",
    position: "right",        // right | left
    endpoint: null,           // POST JSON {messages:[{role,content}]} -> {reply} | {choices:[{message:{content}}]}
    provider: null,           // "openai" (client-side; dev only — exposes your key)
    apiKey: null,
    model: "gpt-4o-mini",
    apiUrl: "https://api.openai.com/v1/chat/completions",
    systemPrompt: "You are a helpful, concise assistant.",
    maxHistory: 20,
    storageKey: null          // if set, persists conversation in localStorage
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "style") node.style.cssText = attrs[k];
      else if (k === "html") node.innerHTML = attrs[k];
      else node.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) {
      node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  }

  function AIChatWidget(config) {
    this.cfg = Object.assign({}, DEFAULTS, config || {});
    this.history = [];
    this.mounted = false;
    this._loadHistory();
  }

  AIChatWidget.prototype._loadHistory = function () {
    if (!this.cfg.storageKey) return;
    try {
      var raw = localStorage.getItem(this.cfg.storageKey);
      if (raw) this.history = JSON.parse(raw);
    } catch (e) { this.history = []; }
  };

  AIChatWidget.prototype._saveHistory = function () {
    if (!this.cfg.storageKey) return;
    try {
      localStorage.setItem(this.cfg.storageKey, JSON.stringify(this.history.slice(-this.cfg.maxHistory)));
    } catch (e) { /* quota */ }
  };

  AIChatWidget.prototype._send = function (text) {
    var self = this;
    this.history.push({ role: "user", content: text });
    this._appendMsg("user", text);
    this._showTyping(true);

    var done = function (replyText) {
      self._showTyping(false);
      self.history.push({ role: "assistant", content: replyText });
      self._appendMsg("bot", replyText);
      self._saveHistory();
      self._scrollDown();
    };
    var fail = function () {
      self._showTyping(false);
      self._appendMsg("bot", "Sorry, something went wrong. Please try again.");
      self._scrollDown();
    };

    if (this.cfg.provider === "openai" && this.cfg.apiKey) {
      fetch(this.cfg.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + this.cfg.apiKey
        },
        body: JSON.stringify({
          model: this.cfg.model,
          messages: [{ role: "system", content: this.cfg.systemPrompt }].concat(this.history.slice(-this.cfg.maxHistory))
        })
      }).then(function (r) { return r.json(); })
        .then(function (d) {
          var reply = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
          done(reply || "No response received.");
        })
        .catch(fail);
      return;
    }

    if (this.cfg.endpoint) {
      fetch(this.cfg.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: this.history.slice(-this.cfg.maxHistory) })
      }).then(function (r) { return r.json(); })
        .then(function (d) {
          var reply = d.reply ||
            (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) ||
            (typeof d === "string" ? d : null);
          done(reply || "No response received.");
        })
        .catch(fail);
      return;
    }

    // No backend configured — demo echo
    setTimeout(function () {
      done("This is a demo reply. Configure an `endpoint` or `provider` in AIChatWidget.init() to connect a real AI backend.");
    }, 600);
  };

  AIChatWidget.prototype._appendMsg = function (who, text) {
    var isUser = who === "user";
    var bubble = el("div", {
      style: "max-width:80%;padding:10px 14px;border-radius:14px;font-size:14px;line-height:1.5;word-wrap:break-word;white-space:pre-wrap;" +
        (isUser
          ? "align-self:flex-end;background:linear-gradient(135deg," + this.cfg.accent + "," + this.cfg.accent2 + ");color:#04121f;border-bottom-right-radius:4px;"
          : "align-self:flex-start;background:#1e293b;color:#e2e8f0;border-bottom-left-radius:4px;")
    }, [text]);
    this._msgList.appendChild(bubble);
  };

  AIChatWidget.prototype._showTyping = function (on) {
    if (on) {
      this._typing = el("div", {
        style: "align-self:flex-start;background:#1e293b;color:#94a3b8;padding:10px 16px;border-radius:14px;border-bottom-left-radius:4px;font-size:13px;"
      }, ["typing…"]);
      this._msgList.appendChild(this._typing);
    } else if (this._typing) {
      this._typing.remove();
      this._typing = null;
    }
    this._scrollDown();
  };

  AIChatWidget.prototype._scrollDown = function () {
    var m = this._msgList;
    if (m) m.scrollTop = m.scrollHeight;
  };

  AIChatWidget.prototype._build = function () {
    var self = this, cfg = this.cfg;

    var root = el("div", { id: "ai-chat-widget-root" });

    // Floating button
    var fab = el("button", {
      "aria-label": "Open chat",
      style: "position:fixed;bottom:24px;" + cfg.position + ":24px;width:60px;height:60px;border-radius:50%;border:none;cursor:pointer;z-index:99998;" +
        "background:linear-gradient(135deg," + cfg.accent + "," + cfg.accent2 + ");box-shadow:0 8px 24px rgba(56,189,248,.4);" +
        "display:flex;align-items:center;justify-content:center;transition:transform .2s;"
    });
    fab.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#04121f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>';
    fab.onmouseenter = function () { fab.style.transform = "scale(1.08)"; };
    fab.onmouseleave = function () { fab.style.transform = "scale(1)"; };

    // Panel
    var panel = el("div", {
      style: "position:fixed;bottom:100px;" + cfg.position + ":24px;width:360px;max-width:calc(100vw - 32px);height:520px;max-height:calc(100vh - 140px);" +
        "background:#0f172a;border:1px solid #1e293b;border-radius:18px;z-index:99999;display:none;flex-direction:column;overflow:hidden;" +
        "box-shadow:0 24px 64px rgba(0,0,0,.5);font-family:'Segoe UI',system-ui,sans-serif;"
    });

    // Header
    var header = el("div", {
      style: "padding:18px 20px;background:linear-gradient(135deg," + cfg.accent + "," + cfg.accent2 + ");display:flex;align-items:center;gap:12px;"
    });
    var avatar = el("div", {
      style: "width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font-size:18px;"
    }, ["🤖"]);
    var headText = el("div", {}, []);
    headText.appendChild(el("div", { style: "font-weight:700;color:#04121f;font-size:15px;" }, [cfg.title]));
    headText.appendChild(el("div", { style: "font-size:12px;color:rgba(4,18,31,.7);" }, [cfg.subtitle]));
    var closeBtn = el("button", {
      "aria-label": "Close chat",
      style: "margin-left:auto;background:none;border:none;color:#04121f;font-size:22px;cursor:pointer;line-height:1;padding:0 4px;"
    }, ["×"]);
    header.appendChild(avatar); header.appendChild(headText); header.appendChild(closeBtn);

    // Messages
    var msgs = el("div", {
      style: "flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:10px;background:#0b1120;"
    });

    // Input bar
    var inputBar = el("div", { style: "padding:12px 14px;background:#0f172a;border-top:1px solid #1e293b;display:flex;gap:10px;align-items:center;" });
    var input = el("input", {
      type: "text", placeholder: cfg.placeholder,
      style: "flex:1;padding:11px 14px;border-radius:10px;border:1px solid #1e293b;background:#111c33;color:#e2e8f0;font-size:14px;outline:none;"
    });
    input.onfocus = function () { input.style.borderColor = cfg.accent; };
    input.onblur = function () { input.style.borderColor = "#1e293b"; };
    var sendBtn = el("button", {
      "aria-label": "Send",
      style: "width:42px;height:42px;border-radius:10px;border:none;cursor:pointer;background:linear-gradient(135deg," + cfg.accent + "," + cfg.accent2 + ");display:flex;align-items:center;justify-content:center;flex-shrink:0;"
    });
    sendBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#04121f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>';

    var submit = function () {
      var v = input.value.trim();
      if (!v) return;
      input.value = "";
      self._send(v);
    };
    sendBtn.onclick = submit;
    input.onkeydown = function (e) { if (e.key === "Enter") submit(); };

    inputBar.appendChild(input); inputBar.appendChild(sendBtn);
    panel.appendChild(header); panel.appendChild(msgs); panel.appendChild(inputBar);

    root.appendChild(panel); root.appendChild(fab);
    document.body.appendChild(root);

    this._msgList = msgs;
    this._panel = panel;
    this._fab = fab;

    // Greeting
    this._appendMsg("bot", cfg.greeting);
    // Replay persisted history
    this.history.forEach(function (m) { self._appendMsg(m.role === "user" ? "user" : "bot", m.content); });

    var open = function () {
      panel.style.display = "flex";
      fab.style.display = "none";
      setTimeout(function () { input.focus(); self._scrollDown(); }, 50);
    };
    var close = function () {
      panel.style.display = "none";
      fab.style.display = "flex";
    };
    fab.onclick = open;
    closeBtn.onclick = close;

    this.open = open;
    this.close = close;
    this.mounted = true;
  };

  AIChatWidget.prototype.init = function () {
    if (this.mounted) return this;
    this._build();
    return this;
  };

  // Singleton helper
  AIChatWidget.init = function (config) {
    if (global.__aiChatWidget) return global.__aiChatWidget;
    var w = new AIChatWidget(config);
    w.init();
    global.__aiChatWidget = w;
    return w;
  };

  global.AIChatWidget = AIChatWidget;
})(typeof window !== "undefined" ? window : this);