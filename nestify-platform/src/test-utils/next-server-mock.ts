// Minimal Jest-friendly mock for next/server
export class NextRequest {
  url: string;
  method: string;
  headers: { get: (key: string) => string | null };
  private _body: any;

  constructor(url: string, init: any = {}) {
    this.url = url;
    this.method = init.method || 'GET';
    const raw = init.headers || {};
    const map: Record<string, string> = {};
    // normalize headers to lowercase keys
    Object.entries(raw).forEach(([k, v]) => {
      map[k.toLowerCase()] = String(v);
    });
    this.headers = {
      get(key: string) {
        return map[key.toLowerCase()] ?? null;
      },
    };
    this._body = init.body;
  }

  async json() {
    if (this._body === undefined) return undefined;
    try {
      return typeof this._body === 'string' ? JSON.parse(this._body) : this._body;
    } catch (e) {
      return this._body;
    }
  }

  async text() {
    if (!this._body) return '';
    return typeof this._body === 'string' ? this._body : JSON.stringify(this._body);
  }

  // Basic formData mock (returns map of keys to values or files)
  async formData() {
    // If body is a FormData-like object, return it; otherwise parse JSON
    if (this._body && typeof this._body === 'object' && typeof this._body.get === 'function') {
      return this._body;
    }
    const data = await this.json();
    const fd: any = {
      _map: new Map(),
      get(key: string) { return this._map.get(key); },
      getAll(key: string) { return this._map.get(key) || []; },
      append(key: string, val: any) { if (!this._map.has(key)) this._map.set(key, []); this._map.get(key).push(val); }
    };
    if (data && typeof data === 'object') {
      Object.entries(data).forEach(([k, v]) => fd.append(k, v));
    }
    return fd;
  }
}

export class NextResponse {
  status: number;
  body: any;
  headers: Record<string, string>;

  constructor(body: any, init: any = {}) {
    this.body = body;
    this.status = init.status || 200;
    this.headers = init.headers || {};
  }

  static json(body: any, init: any = {}) {
    return new NextResponse(body, init);
  }

  static redirect(url: string) {
    return new NextResponse(null, { status: 302, headers: { Location: url } });
  }

  async json() {
    return this.body;
  }
}

// Provide global Request polyfill simple class if needed
if (typeof (global as any).Request === 'undefined') {
  (global as any).Request = class {};
}

export default {};
