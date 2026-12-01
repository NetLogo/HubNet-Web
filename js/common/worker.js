// Only the fields domain.js reads may be forwarded; anything in a worker URL
// ends up in access logs, history, and ErrorEvent.filename.
const workerConfigKeys = ["root", "galaProto", "wsProto", "galaPort", "hnwPort"];

// (String) => Worker[_]
export default function genWorker(url) {

  // Workers have no `window`, so domain.js can't read window.__HNW_CONFIG__
  // there and would fall back to localhost dev defaults. Forward the
  // non-secret subset in the worker URL; client-config.js recovers it from
  // self.location inside the worker.
  const fullCfg = (typeof window !== "undefined" && window.__HNW_CONFIG__) || {};
  const cfg     = Object.fromEntries(
    workerConfigKeys.filter((k) => k in fullCfg).map((k) => [k, fullCfg[k]])
  );
  const sep     = url.includes("?") ? "&" : "?";
  const fullURL = `${url}${sep}hnwConfig=${encodeURIComponent(JSON.stringify(cfg))}`;

  const worker = new Worker(fullURL, { type: "module" });

  worker.onerror = (e) => {
    console.error("Web Worker error!", e);
  };

  return worker;

}
