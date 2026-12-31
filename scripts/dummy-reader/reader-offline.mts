import { downloadDummyPack, readActiveDummyPack } from "../pre-f02/offline.mts";
import type { DummyPack } from "../pre-f02/pack.mts";

export const savedReaderPack = () => readActiveDummyPack().catch(() => undefined);

export async function loadReaderPack(saved: DummyPack | undefined, onServerUnavailable?: () => void): Promise<DummyPack> {
  if (saved && !navigator.onLine) return saved;
  try {
    const response = await fetch("/reader-data.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    if (error instanceof TypeError) onServerUnavailable?.();
    if (saved) return saved;
    throw error;
  }
}

export async function openReaderPack(button: HTMLButtonElement, status: HTMLElement): Promise<DummyPack> {
  let saved = await savedReaderPack();
  let workerReady = false;
  let workerFailed = false;
  let downloading = false;
  let downloadFailed = false;
  let serverUnavailable = false;

  function render() {
    const version = saved ? `Paket v${saved.version} tersimpan.` : "Paket belum diunduh.";
    const connection = !navigator.onLine ? "Luring."
      : serverUnavailable ? "Server lokal tidak terjangkau." : "Daring.";
    if (downloading) {
      status.textContent = "Mengunduh dan memeriksa paket dummy…";
    } else if (downloadFailed) {
      status.textContent = `${connection} Unduhan gagal. ${version}`;
    } else if (workerFailed) {
      status.textContent = "Akses luring tidak tersedia di browser ini.";
    } else if (!workerReady) {
      status.textContent = `${connection} Menyiapkan akses luring…`;
    } else {
      status.textContent = `${connection} ${version}`;
    }
    status.dataset.state = downloadFailed || workerFailed ? "error" : "";
    button.disabled = !workerReady || downloading || !navigator.onLine;
    button.textContent = saved ? "Perbarui paket luring" : "Unduh untuk luring";
  }

  function checkController() {
    workerReady = Boolean(navigator.serviceWorker.controller);
    if (workerReady) workerFailed = false;
    render();
  }

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("controllerchange", checkController);
    checkController();
    navigator.serviceWorker.register("/reader-sw.js").then((registration) => {
      const installer = registration.installing;
      const checkInstallation = () => {
        if (installer?.state === "redundant" && !navigator.serviceWorker.controller) {
          workerFailed = true;
          render();
        }
      };
      installer?.addEventListener("statechange", checkInstallation);
      checkInstallation();
    }).catch(() => {
      if (!workerReady) workerFailed = true;
      render();
    });
  } else {
    workerFailed = true;
  }

  window.addEventListener("online", () => {
    serverUnavailable = false;
    render();
  });
  window.addEventListener("offline", render);
  button.onclick = async () => {
    downloading = true;
    downloadFailed = false;
    render();
    try {
      const response = await fetch("/manifest.dummy.json");
      serverUnavailable = false;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      saved = await downloadDummyPack("/pack.dummy.json", await response.json());
    } catch (error) {
      if (error instanceof TypeError) serverUnavailable = true;
      downloadFailed = true;
    } finally {
      downloading = false;
      render();
    }
  };
  render();

  return loadReaderPack(saved, () => {
    serverUnavailable = true;
    render();
  });
}
