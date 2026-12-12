/**
 * Адаптер платформы VK Games (VK Bridge SDK) с безопасным фолбэком вне ВК.
 * - Инициализация VKWebAppInit и события сворачивания VKWebAppViewHide/Restore
 * - Interstitial с грейс-периодом (120с) и кулдауном (90с)
 * - Rewarded-видео со строгой проверкой data.result === true
 * - Нижний баннер (показ на карте/меню, скрытие в бою)
 * - Облачные сохранения VKWebAppStorageSet / Get (лимит ~4 КБ на ключ)
 */

const INTERSTITIAL_GRACE_MS = 120_000;
const INTERSTITIAL_COOLDOWN_MS = 90_000;
const VK_STORAGE_LIMIT = 3900;
const BRIDGE_TIMEOUT_MS = 1800;

function withTimeout(promise, ms = BRIDGE_TIMEOUT_MS) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('VK Bridge timeout')), ms))
  ]);
}

function hasVKLaunchParams() {
  try {
    const s = typeof window !== 'undefined' ? window.location?.search || '' : '';
    return /[?&](vk_app_id|vk_user_id|vk_platform)=/.test(s);
  } catch (_) { return false; }
}

class PlatformAdapter {
  constructor() {
    this.bridge = null;
    this.isVK = false;
    this.initialized = false;
    this.mockAds = false;
    this.startedAt = Date.now();
    this.lastInterstitialAt = 0;
    this.adBusy = false;
    this.bannerShown = false;
    this._muteHandler = null;
  }

  /** Регистрирует колбэк для мьюта/размьюта звука (Audio.setAdMuted) */
  setMuteHandler(fn) {
    this._muteHandler = fn;
  }

  async init() {
    if (this.initialized) return this.isVK;
    this.initialized = true;
    this.startedAt = Date.now();

    try {
      const search = typeof window !== 'undefined' ? window.location?.search || '' : '';
      this.mockAds = search.includes('mockAds=1');
    } catch (_) { this.mockAds = false; }

    let bridge = typeof window !== 'undefined' ? window.vkBridge : null;
    if (!bridge && hasVKLaunchParams()) {
      const deadline = Date.now() + 1500;
      while (!bridge && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 50));
        bridge = typeof window !== 'undefined' ? window.vkBridge : null;
      }
    }
    if (!bridge || typeof bridge.send !== 'function') {
      this.isVK = false;
      return false;
    }

    // Вне среды ВКонтакте (например, GitHub Pages) не вызываем VKWebAppInit,
    // иначе postMessage может зависнуть без ответа родительского окна.
    const inVK = hasVKLaunchParams()
      || (typeof bridge.isEmbedded === 'function' && bridge.isEmbedded())
      || (typeof bridge.isWebView === 'function' && bridge.isWebView());
    if (!inVK && typeof window.vkBridge.isEmbedded === 'function') {
      this.isVK = false;
      return false;
    }

    this.bridge = bridge;
    try {
      await withTimeout(bridge.send('VKWebAppInit'), BRIDGE_TIMEOUT_MS);
      this.isVK = true;
      if (typeof bridge.subscribe === 'function') {
        bridge.subscribe((ev) => {
          const type = ev?.detail?.type;
          if (type === 'VKWebAppViewHide') this._setMuted(true);
          else if (type === 'VKWebAppViewRestore') this._setMuted(false);
        });
      }
      // Предзагрузка нативной рекламы (не критично, если не поддерживается)
      bridge.send('VKWebAppCheckNativeAds', { ad_format: 'reward' }).catch(() => {});
      bridge.send('VKWebAppCheckNativeAds', { ad_format: 'interstitial' }).catch(() => {});
    } catch (_) {
      this.isVK = false;
    }
    return this.isVK;
  }

  /** Можно ли показывать кнопки Rewarded-рекламы (в ВК или с ?mockAds=1) */
  canShowRewarded() {
    return this.isVK || this.mockAds;
  }

  _setMuted(muted) {
    try { if (this._muteHandler) this._muteHandler(Boolean(muted)); } catch (_) {}
  }

  /** Показ полноэкранной рекламы только в естественных паузах и с кулдауном */
  async showInterstitial(force = false) {
    if (this.adBusy) return false;
    const now = Date.now();
    if (!force) {
      if (now - this.startedAt < INTERSTITIAL_GRACE_MS) return false;
      if (now - this.lastInterstitialAt < INTERSTITIAL_COOLDOWN_MS) return false;
    }
    if (!this.isVK) {
      if (!this.mockAds) return false;
      this.lastInterstitialAt = now;
      return true;
    }
    this.adBusy = true;
    this._setMuted(true);
    try {
      const res = await this.bridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' });
      if (res?.result) this.lastInterstitialAt = Date.now();
      return Boolean(res?.result);
    } catch (_) {
      return false;
    } finally {
      this._setMuted(false);
      this.adBusy = false;
    }
  }

  /** Показ рекламы за вознаграждение; награда выдаётся только при result === true */
  async showRewarded() {
    if (this.adBusy) return false;
    if (!this.isVK) {
      return Boolean(this.mockAds);
    }
    this.adBusy = true;
    this._setMuted(true);
    try {
      const res = await this.bridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' });
      return Boolean(res?.result);
    } catch (_) {
      return false;
    } finally {
      this._setMuted(false);
      this.adBusy = false;
    }
  }

  /** Управление нижним баннером: показываем на карте/меню, скрываем в бою */
  async setBannerVisible(visible) {
    if (!this.isVK || !this.bridge) return;
    if (visible === this.bannerShown) return;
    try {
      if (visible) {
        const res = await this.bridge.send('VKWebAppShowBannerAd', { banner_location: 'bottom' });
        this.bannerShown = Boolean(res?.result);
      } else {
        await this.bridge.send('VKWebAppHideBannerAd');
        this.bannerShown = false;
      }
    } catch (_) {
      this.bannerShown = false;
    }
  }

  /** Сохраняет компактную строку в VK Cloud Storage (лимит ~4 КБ на ключ) */
  async cloudSave(key, value) {
    if (!this.isVK || !this.bridge) return false;
    const str = String(value ?? '');
    if (str.length > VK_STORAGE_LIMIT) return false;
    try {
      await withTimeout(this.bridge.send('VKWebAppStorageSet', { key, value: str }), BRIDGE_TIMEOUT_MS);
      return true;
    } catch (_) {
      return false;
    }
  }

  /** Читает ключи из VK Cloud Storage */
  async cloudLoad(keys) {
    if (!this.isVK || !this.bridge) return {};
    try {
      const res = await withTimeout(this.bridge.send('VKWebAppStorageGet', { keys }), BRIDGE_TIMEOUT_MS);
      const out = {};
      (res?.keys || []).forEach((item) => {
        if (item && item.key && item.value) out[item.key] = item.value;
      });
      return out;
    } catch (_) {
      return {};
    }
  }
}

export const Platform = new PlatformAdapter();
