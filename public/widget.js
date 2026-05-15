(function() {
  // Prevent multiple injections
  if (window.__SCHOOL_CHATBOT_INJECTED__) return;
  window.__SCHOOL_CHATBOT_INJECTED__ = true;

  // Configuration from script tag attributes
  var scriptTag = document.currentScript;
  var domain = (scriptTag && scriptTag.getAttribute('data-domain')) || window.location.hostname;
  var schoolId = (scriptTag && scriptTag.getAttribute('data-school-id')) || '';

  // If no schoolId provided, we can't load the widget
  if (!schoolId) {
    console.error('[School Chatbot] Error: data-school-id attribute is required on the script tag.');
    return;
  }

  // Widget container styles
  const widgetStyles = `
    .school-chatbot-widget-container * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    .school-chatbot-widget-container {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
    }
  `;

  // Inject widget styles
  const styleEl = document.createElement('style');
  styleEl.textContent = widgetStyles;
  document.head.appendChild(styleEl);

  // Generate iframe URL with parameters
  const scriptSrc = scriptTag && scriptTag.src ? new URL(scriptTag.src).origin : 'http://localhost:3000';
  const widgetUrl = `${scriptSrc}/widget?schoolId=${encodeURIComponent(schoolId)}`;

  // Create iframe
  const iframe = document.createElement('iframe');
  iframe.src = widgetUrl;
  iframe.style.cssText = `
    position: fixed;
    bottom: 0;
    right: 0;
    width: 420px;
    height: 620px;
    border: none;
    z-index: 2147483647;
    background: transparent;
    transition: all 0.3s ease;
  `;
  iframe.setAttribute('allow', 'clipboard-write');
  iframe.setAttribute('scrolling', 'no');
  iframe.setAttribute('title', 'School Chatbot');

  // Add iframe to page
  const container = document.createElement('div');
  container.className = 'school-chatbot-widget-container';
  container.appendChild(iframe);
  document.body.appendChild(container);

  console.log('[School Chatbot] Widget loaded successfully. School ID:', schoolId);
})();
