export function registerSW() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
        });
        
        console.log('SW registered:', registration.scope);
        
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                showUpdateNotification(registration);
              }
            });
          }
        });
        
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (refreshing) return;
          refreshing = true;
          window.location.reload();
        });
        
      } catch (error) {
        console.log('SW registration failed:', error);
      }
    });
  }
}

function showUpdateNotification(registration) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, #1e1e2e, #2a2a3e);
    border: 1px solid #4a4a6a;
    border-radius: 12px;
    padding: 16px 24px;
    color: white;
    font-family: system-ui, sans-serif;
    font-size: 14px;
    z-index: 10000;
    box-shadow: 0 10px 40px rgba(0,0,0,0.4);
    display: flex;
    align-items: center;
    gap: 16px;
    animation: slideUp 0.3s ease-out;
  `;
  
  notification.innerHTML = `
    <span>A new version is available!</span>
    <button id="sw-update-btn" style="
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      border: none;
      color: white;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 13px;
    ">Update</button>
    <button id="sw-dismiss-btn" style="
      background: transparent;
      border: 1px solid #4a4a6a;
      color: #aaa;
      padding: 8px 12px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 13px;
    ">Later</button>
  `;
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideUp {
      from { opacity: 0; transform: translateX(-50%) translateY(20px); }
      to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
  `;
  document.head.appendChild(style);
  document.body.appendChild(notification);
  
  document.getElementById('sw-update-btn').addEventListener('click', () => {
    registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    notification.remove();
  });
  
  document.getElementById('sw-dismiss-btn').addEventListener('click', () => {
    notification.remove();
  });
}

export function requestInstallPrompt() {
  let deferredPrompt;
  
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    showInstallButton(deferredPrompt);
  });
  
  window.addEventListener('appinstalled', () => {
    console.log('PWA installed');
    deferredPrompt = null;
  });
}

function showInstallButton(deferredPrompt) {
  if (document.getElementById('pwa-install-btn')) return;
  
  const btn = document.createElement('button');
  btn.id = 'pwa-install-btn';
  btn.textContent = 'Install SKYFURY';
  btn.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border: none;
    color: white;
    padding: 12px 20px;
    border-radius: 12px;
    font-weight: 600;
    cursor: pointer;
    font-size: 14px;
    font-family: system-ui, sans-serif;
    box-shadow: 0 4px 20px rgba(99, 102, 241, 0.4);
    z-index: 1000;
    animation: slideUp 0.3s ease-out;
  `;
  
  btn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        console.log('User accepted install');
      }
      deferredPrompt = null;
      btn.remove();
    }
  });
  
  document.body.appendChild(btn);
}

export function setupOfflineDetection() {
  const updateOnlineStatus = () => {
    const indicator = document.getElementById('offline-indicator');
    if (!navigator.onLine) {
      if (!indicator) {
        const div = document.createElement('div');
        div.id = 'offline-indicator';
        div.textContent = '🌐 Offline Mode';
        div.style.cssText = `
          position: fixed;
          top: 10px;
          left: 50%;
          transform: translateX(-50%);
          background: #ef4444;
          color: white;
          padding: 8px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          z-index: 10000;
          font-family: system-ui, sans-serif;
          animation: slideDown 0.3s ease-out;
        `;
        document.body.appendChild(div);
      }
    } else if (indicator) {
      indicator.remove();
    }
  };
  
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideDown {
      from { opacity: 0; transform: translateX(-50%) translateY(-10px); }
      to { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
  `;
  document.head.appendChild(style);
  
  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();
}