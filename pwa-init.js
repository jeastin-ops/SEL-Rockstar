/**
 * PWA Initialization Script
 * Handles service worker registration and PWA features
 */

(function() {
  'use strict';

  // Check for service worker support
  if (!('serviceWorker' in navigator)) {
    console.log('Service Worker not supported in this browser');
    return;
  }

  // Register service worker
  async function registerServiceWorker() {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js', {
        scope: '/'
      });

      console.log('Service Worker registered successfully:', registration.scope);

      // Check for updates on page load
      registration.update();

      // Handle updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // New service worker available
            showUpdateNotification();
          }
        });
      });

      // Listen for messages from service worker
      navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);

      // Check for updates periodically (every hour)
      setInterval(() => {
        registration.update();
      }, 60 * 60 * 1000);

      return registration;
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }

  // Handle messages from service worker
  function handleServiceWorkerMessage(event) {
    const { type, message } = event.data;

    switch (type) {
      case 'SYNC_DATA':
        console.log('Background sync triggered:', message);
        // Trigger data sync in your app
        if (window.App && window.App.syncData) {
          window.App.syncData();
        }
        break;

      case 'CACHE_UPDATED':
        console.log('Cache updated:', message);
        break;

      default:
        console.log('Unknown message type:', type);
    }
  }

  // Show update notification
  function showUpdateNotification() {
    const notification = document.createElement('div');
    notification.id = 'sw-update-notification';
    notification.className = 'fixed bottom-4 right-4 bg-blue-600 text-white px-6 py-4 rounded-lg shadow-lg z-50 max-w-sm';
    notification.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="flex-1">
          <p class="font-semibold mb-1">Update Available</p>
          <p class="text-sm opacity-90">A new version is ready. Reload to update.</p>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" class="text-white opacity-75 hover:opacity-100">
          ✕
        </button>
      </div>
      <button
        onclick="location.reload()"
        class="mt-3 w-full bg-white text-blue-600 font-semibold py-2 px-4 rounded hover:bg-blue-50 transition"
      >
        Reload Now
      </button>
    `;

    document.body.appendChild(notification);

    // Auto-remove after 30 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 30000);
  }

  // Install prompt handling
  let deferredInstallPrompt;

  window.addEventListener('beforeinstallprompt', (event) => {
    // Prevent the mini-infobar from appearing
    event.preventDefault();

    // Save the event for later use
    deferredInstallPrompt = event;

    // Show custom install button
    showInstallButton();

    console.log('Install prompt available');
  });

  // Show install button
  function showInstallButton() {
    const installButton = document.createElement('button');
    installButton.id = 'pwa-install-button';
    installButton.className = 'fixed bottom-4 left-4 bg-purple-600 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2 hover:bg-purple-700 transition';
    installButton.innerHTML = `
      <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"/>
      </svg>
      <span>Install App</span>
      <button class="ml-2 opacity-75 hover:opacity-100" onclick="event.stopPropagation(); this.parentElement.parentElement.remove();">
        ✕
      </button>
    `;

    installButton.addEventListener('click', async (e) => {
      if (e.target.tagName === 'BUTTON' && e.target !== installButton) return;

      if (!deferredInstallPrompt) return;

      // Show the install prompt
      deferredInstallPrompt.prompt();

      // Wait for the user's response
      const { outcome } = await deferredInstallPrompt.userChoice;

      console.log(`Install prompt outcome: ${outcome}`);

      // Clear the deferred prompt
      deferredInstallPrompt = null;

      // Remove the install button
      installButton.remove();
    });

    document.body.appendChild(installButton);

    // Auto-hide after 30 seconds
    setTimeout(() => {
      if (installButton.parentElement) {
        installButton.remove();
      }
    }, 30000);
  }

  // Track installation
  window.addEventListener('appinstalled', () => {
    console.log('PWA installed successfully');

    // Hide install button
    const installButton = document.getElementById('pwa-install-button');
    if (installButton) {
      installButton.remove();
    }

    // Track analytics
    if (window.gtag) {
      window.gtag('event', 'pwa_install', {
        event_category: 'engagement',
        event_label: 'PWA Installation'
      });
    }
  });

  // Check if running as installed PWA
  function isInstalledPWA() {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone === true;
  }

  // Add PWA class to body if installed
  if (isInstalledPWA()) {
    document.documentElement.classList.add('pwa-installed');
    console.log('Running as installed PWA');
  }

  // Network status monitoring
  function updateOnlineStatus() {
    const isOnline = navigator.onLine;

    if (isOnline) {
      console.log('Connection restored');
      document.documentElement.classList.remove('offline');
      document.documentElement.classList.add('online');

      // Trigger background sync
      if ('sync' in registration) {
        registration.sync.register('sync-data').catch((err) => {
          console.log('Background sync failed:', err);
        });
      }
    } else {
      console.log('Connection lost');
      document.documentElement.classList.remove('online');
      document.documentElement.classList.add('offline');
    }

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('connectionchange', {
      detail: { online: isOnline }
    }));
  }

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  // Initial status check
  updateOnlineStatus();

  // Push notification support
  async function requestNotificationPermission() {
    if (!('Notification' in window)) {
      console.log('Notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  // Expose notification request to app
  window.requestNotificationPermission = requestNotificationPermission;

  // Initialize service worker on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerServiceWorker);
  } else {
    registerServiceWorker();
  }

  // Export utilities
  window.PWA = {
    isInstalled: isInstalledPWA,
    requestNotifications: requestNotificationPermission,
    showInstallPrompt: () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
      }
    }
  };

  console.log('PWA initialization script loaded');
})();
