/**
 * Decodes the cliff build clip into JPEG frames, then serves them as bitmaps.
 * mp4box demuxes inside a worker; decoded frames go to nested encoder workers,
 * so the page only ever receives small blobs.
 */

const MP4BOX = 'https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js';

export const FRAMES = 250;
export const FPS = 25;

const ENCODER_SRC = `
self.onmessage = async (e) => {
  const { i, frame, w, h, q } = e.data;
  try {
    const c = new OffscreenCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.drawImage(frame, 0, 0, w, h);
    frame.close();
    const blob = await c.convertToBlob({ type: 'image/jpeg', quality: q });
    self.postMessage({ i, blob });
  } catch (err) {
    try { frame.close(); } catch (e) {}
    self.postMessage({ i, err: String((err && err.message) || err) });
  }
};
`;

const DECODER_SRC = `
importScripts(${JSON.stringify(MP4BOX)});

let dec = null;
let encoders = [];
let queue = [];
let outstanding = 0;
let received = 0;
let total = 0;
let cfg = null;
let flushing = false;

self.onmessage = (e) => {
  const m = e.data;
  if (m && m.t === 'start') run(m).catch((err) => fail(err));
};

function fail(err) {
  self.postMessage({ t: 'err', message: String((err && err.message) || err) });
}

async function run(m) {
  cfg = m;
  const encSrc = new Blob([m.encoderSrc], { type: 'text/javascript' });
  const encUrl = URL.createObjectURL(encSrc);
  for (let k = 0; k < m.encCount; k++) {
    const w = new Worker(encUrl);
    w.onmessage = (ev) => {
      const d = ev.data || {};
      if (d.blob) self.postMessage({ t: 'frame', i: d.i, blob: d.blob });
    };
    encoders.push(w);
  }

  const res = await fetch(m.url, { mode: 'cors' });
  if (!res.ok) throw new Error('video ' + res.status);
  const buf = await res.arrayBuffer();

  const file = MP4Box.createFile();
  const info = await new Promise((resolve, reject) => {
    file.onError = (e) => reject(new Error('mp4box ' + String(e)));
    file.onReady = resolve;
    buf.fileStart = 0;
    file.appendBuffer(buf);
    file.flush();
  });

  const track = info.videoTracks && info.videoTracks[0];
  if (!track) throw new Error('no video track');
  total = track.nb_samples || 0;

  let desc;
  try {
    const trak = file.getTrackById(track.id);
    const entries = trak.mdia.minf.stbl.stsd.entries;
    for (const entry of entries) {
      const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
      if (box) {
        const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
        box.write(stream);
        desc = new Uint8Array(stream.buffer, 8);
        break;
      }
    }
  } catch (e) {}

  dec = new VideoDecoder({
    output: onFrame,
    error: (e) => fail(e),
  });

  dec.configure({
    codec: track.codec,
    description: desc,
    codedWidth: track.video.width,
    codedHeight: track.video.height,
    optimizeForLatency: true,
  });

  file.onSamples = (id, user, samples) => {
    for (const s of samples) queue.push(s);
    pump();
  };

  file.setExtractionOptions(track.id, null, { nbSamples: 24 });
  file.start();
  self.postMessage({ t: 'ready', total: total });
}

function pump() {
  if (!dec) return;
  while (queue.length && outstanding < 16 && dec.decodeQueueSize <= 6) {
    const s = queue.shift();
    try {
      dec.decode(
        new EncodedVideoChunk({
          type: s.is_sync ? 'key' : 'delta',
          timestamp: (s.cts * 1e6) / s.timescale,
          duration: (s.duration * 1e6) / s.timescale,
          data: s.data,
        }),
      );
      outstanding++;
    } catch (err) {
      fail(err);
      return;
    }
  }

  if (!flushing && total && received >= total && !queue.length && outstanding === 0) {
    flushing = true;
    dec.flush().then(
      () => {
        self.postMessage({ t: 'done', total: total });
        for (const w of encoders) w.terminate();
        try { dec.close(); } catch (e) {}
      },
      () => {},
    );
  }
}

function onFrame(frame) {
  outstanding = Math.max(0, outstanding - 1);
  received++;
  const i = Math.round(frame.timestamp / (1e6 / (cfg.fps || 25)));
  if (encoders.length && i >= 0 && i < (total || 1e9)) {
    const w = encoders[i % encoders.length];
    w.postMessage({ i, frame, w: cfg.w, h: cfg.h, q: cfg.q }, [frame]);
  } else {
    try { frame.close(); } catch (e) {}
  }
  pump();
}
`;

export type BuildFrames = {
  slots: (Blob | undefined)[];
  avail: number;
  done: boolean;
  ready: boolean;
  /** Cached bitmap for a frame, or null while it is still being decoded. */
  get(i: number): ImageBitmap | null;
  /** Asks for the frames around what is on screen and where the scroll is going. */
  want(shown: number, target: number): void;
  destroy(): void;
};

const isSmall = () =>
  typeof window !== 'undefined' &&
  (window.innerWidth <= 820 || window.innerHeight > window.innerWidth);

export function canDecodeFrames() {
  return typeof window !== 'undefined' && 'VideoDecoder' in window;
}

export function createBuildFrames(url: string): BuildFrames {
  const small = isSmall();
  const cap = small ? 48 : 96;
  const slots: (Blob | undefined)[] = new Array(FRAMES);
  const cache = new Map<number, ImageBitmap>();
  const pending = new Set<number>();
  const state = { avail: 0, done: false, ready: false };
  let shown = 0;
  let killed = false;

  const workerUrl = URL.createObjectURL(new Blob([DECODER_SRC], { type: 'text/javascript' }));
  const worker = new Worker(workerUrl);
  worker.postMessage({
    t: 'start',
    url,
    fps: FPS,
    encCount: small ? 2 : 4,
    w: small ? 1280 : 1600,
    h: small ? 720 : 900,
    q: 0.88,
    encoderSrc: ENCODER_SRC,
  });

  worker.onmessage = (event) => {
    const d = event.data || {};
    if (d.t === 'frame' && typeof d.i === 'number' && d.i >= 0 && d.i < FRAMES) {
      slots[d.i] = d.blob;
      while (state.avail < FRAMES && slots[state.avail]) state.avail++;
      state.ready = state.avail > 4;
    } else if (d.t === 'done') {
      state.done = true;
    } else if (d.t === 'err') {
      state.done = true;
    }
  };

  const status = {
    get avail() {
      return state.avail;
    },
    get done() {
      return state.done;
    },
    get ready() {
      return state.ready;
    },
    get slots() {
      return slots;
    },
    get(i: number) {
      const safe = Math.max(0, Math.min(FRAMES - 1, Math.round(i)));
      const hit = cache.get(safe);
      if (hit) {
        cache.delete(safe);
        cache.set(safe, hit);
        return hit;
      }
      return null;
    },
    want(now: number, target: number) {
      const at = Math.max(0, Math.min(FRAMES - 1, Math.round(now)));
      shown = at;
      const goal = Math.max(0, Math.min(FRAMES - 1, Math.round(target)));
      const ahead = small ? 16 : 30;
      const order: number[] = [at];
      const dir = goal >= at ? 1 : -1;
      for (let i = at; i !== goal; i += dir) order.push(i);
      for (let i = goal; i <= goal + ahead && i < FRAMES; i++) order.push(i);
      for (let i = at - 1; i >= Math.max(0, at - 3); i--) order.push(i);
      for (const i of order) {
        if (pending.size >= 6) break;
        ensure(i);
      }
    },
    destroy() {
      killed = true;
      try {
        worker.terminate();
      } catch {}
      try {
        URL.revokeObjectURL(workerUrl);
      } catch {}
      for (const bmp of cache.values()) {
        try {
          bmp.close();
        } catch {}
      }
      cache.clear();
    },
  };

  function ensure(i: number) {
    if (killed || pending.has(i) || cache.has(i)) return;
    const blob = slots[i];
    if (!blob) return;
    pending.add(i);
    createImageBitmap(blob)
      .then((bmp) => {
        pending.delete(i);
        if (killed) {
          bmp.close();
          return;
        }
        cache.set(i, bmp);
        trim();
      })
      .catch(() => pending.delete(i));
  }

  function trim() {
    while (cache.size > cap) {
      const oldest = cache.keys().next().value as number | undefined;
      if (oldest === undefined || oldest === shown) break;
      const bmp = cache.get(oldest);
      cache.delete(oldest);
      try {
        bmp?.close();
      } catch {}
    }
  }

  return status as unknown as BuildFrames;
}
