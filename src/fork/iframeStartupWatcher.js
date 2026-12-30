import { createSelectionFrameBridge } from "../libs/selectionFrameBridge";
import { isInBlacklist } from "../libs/blacklist";

let pendingIframeStartupCleanup = null;

export function cancelPendingIframeStartup() {
  pendingIframeStartupCleanup?.();
}

export function watchForIframeContent({
  isUserscript,
  setting,
  href,
  hasTranslatableText,
  onReady,
}) {
  const relay = !isInBlacklist(href, setting.tranboxSetting?.blacklist)
    ? createSelectionFrameBridge({})
    : null;
  let active = true;
  const cleanup = () => {
    active = false;
    observer.disconnect();
    window.removeEventListener("pagehide", cleanup);
    relay?.dispose();
    if (pendingIframeStartupCleanup === cleanup) {
      pendingIframeStartupCleanup = null;
    }
  };
  const observer = new MutationObserver(() => {
    if (!active || !hasTranslatableText()) return;
    cleanup();
    void onReady(isUserscript);
  });
  observer.observe(document, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  window.addEventListener("pagehide", cleanup, { once: true });
  pendingIframeStartupCleanup = cleanup;
}
