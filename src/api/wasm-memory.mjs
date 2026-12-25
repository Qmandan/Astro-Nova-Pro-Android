var r = Object.defineProperty;
var a = (e3, t2, s2) => ((e4, t3, s3) => t3 in e4 ? r(e4, t3, { enumerable: true, configurable: true, writable: true, value: s3 }) : e4[t3] = s3)(e3, "symbol" != typeof t2 ? t2 + "" : t2, s2);
var E = { i8: Int8Array.BYTES_PER_ELEMENT, i16: Int16Array.BYTES_PER_ELEMENT, i32: Int32Array.BYTES_PER_ELEMENT, i64: BigInt64Array.BYTES_PER_ELEMENT, float: Float32Array.BYTES_PER_ELEMENT, double: Float64Array.BYTES_PER_ELEMENT };
var i = class {
  constructor(e3, t2) {
    a(this, "_ptr", 0), a(this, "wasm"), this.wasm = e3, this._ptr = t2;
  }
  get ptr() {
    return this._ptr;
  }
  get isValid() {
    return 0 !== this._ptr;
  }
  validatePointer() {
    if (!this.isValid) throw new Error("Cannot operate on freed or invalid pointer");
  }
  free() {
    0 !== this._ptr && (this.wasm._free(this._ptr), this._ptr = 0);
  }
  readAndFree() {
    this.validatePointer();
    const e3 = this.read();
    return this.free(), e3;
  }
  toString() {
    return `${this.constructor.name}(ptr=${this._ptr}, valid=${this.isValid})`;
  }
};
var o = class _o extends i {
  constructor(e3, t2, s2, _2) {
    super(e3, _2 ?? e3._malloc(s2 * E[t2])), a(this, "type"), a(this, "length"), this.type = t2, this.length = s2;
  }
  static from(e3, t2, s2, _2 = []) {
    const r2 = _o.alloc(e3, t2, s2);
    return r2.write(_2), r2;
  }
  static alloc(e3, t2, s2) {
    return new _o(e3, t2, s2);
  }
  add(e3, t2) {
    if (this.validatePointer(), !(e3 >= 0 && e3 < this.length)) throw new Error(`Out-of-bounds access: tried to write at index ${e3} in array of length ${this.length}`);
    this.wasm.setValue(this.ptr + e3 * E[this.type], t2, this.type);
  }
  read() {
    this.validatePointer();
    const e3 = E[this.type];
    return (function(e4, t2) {
      const s2 = e4.slice(0, t2);
      for (; s2.length < t2; ) s2.push(null);
      return s2;
    })(Array.from({ length: this.length }, (t2, s2) => this.wasm.getValue(this.ptr + s2 * e3, this.type)), this.length);
  }
  write(e3) {
    if (this.validatePointer(), e3.length > this.length) throw new Error(`Array length mismatch. Expected ${this.length}, got ${e3.length}`);
    e3.forEach((e4, t2) => this.add(t2, e4));
  }
};
var h = class {
  static boolToC(e3) {
    return e3 ? 1 : 0;
  }
  static boolFromC(e3) {
    return !!e3;
  }
  static charToC(e3) {
    if ("string" != typeof e3 || 1 !== e3.length) throw new Error("Input must be exactly one character");
    const t2 = e3.charCodeAt(0);
    if (t2 < 0 || t2 > 255) throw new Error(`Character '${e3}' is outside ASCII range (0-255)`);
    return t2;
  }
  static charFromC(e3) {
    if (!Number.isInteger(e3) || e3 < 0 || e3 > 255) throw new Error(`Invalid ASCII code: ${e3}. Must be 0-255`);
    return String.fromCharCode(e3);
  }
  static validateNumberType(e3) {
    if (!(e3 in E)) throw new Error(`Unsupported number type: ${e3}`);
    return true;
  }
  static getTypeSize(e3) {
    return this.validateNumberType(e3), E[e3];
  }
};
var n = class extends i {
  constructor() {
    super({}, 0);
  }
  read() {
    throw new Error("Cannot read from a NullPointer");
  }
};
var S = class _S extends i {
  constructor(e3, t2, s2) {
    super(e3, s2 ?? e3._malloc(E[t2])), a(this, "type"), this.type = t2;
  }
  static from(e3, t2, s2) {
    const _2 = _S.alloc(e3, t2);
    return _2.write(s2), _2;
  }
  write(e3) {
    this.validatePointer(), this.add(e3);
  }
  static alloc(e3, t2) {
    return new _S(e3, t2);
  }
  add(e3) {
    this.validatePointer(), this.wasm.setValue(this.ptr, e3, this.type);
  }
  read() {
    return this.validatePointer(), this.wasm.getValue(this.ptr, this.type);
  }
};
var l = class _l extends i {
  constructor(e3, t2, s2) {
    super(e3, s2 ?? e3._malloc(t2 * E.i8)), a(this, "length"), this.length = t2;
  }
  static from(e3, t2, s2 = "") {
    const _2 = _l.alloc(e3, t2 + 1);
    return _2.write(s2), _2;
  }
  static alloc(e3, t2) {
    return new _l(e3, t2);
  }
  write(e3) {
    if (this.validatePointer(), e3.length + 1 > this.length) throw new Error("String length exceeds buffer size");
    this.wasm.stringToUTF8(e3, this.ptr, this.length);
  }
  read() {
    return this.validatePointer(), this.wasm.UTF8ToString(this.ptr, this.length);
  }
};

export {i,o,h,n,S,l};
