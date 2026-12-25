// R203: shared binary parser; browser streaming ZIP adapter remains local.
import {readSF} from "../../api/solar-fire.mjs";
async function chartFiles(file) {
  if (!/\.zip$/i.test(file.name)) {
    if (file.size > 2e7) throw Error("Boyut");
    return [file];
  }
  const view = async (start, n2) => new DataView(await file.slice(start, start + n2).arrayBuffer());
  const size = Math.min(file.size, 65557), tail = await view(file.size - size, size);
  let i2 = size - 22;
  while (i2 >= 0 && tail.getUint32(i2, true) !== 101010256) i2--;
  if (i2 < 0 || tail.getUint32(i2 + 12, true) > 12e6) throw Error("ZIP dizini");
  const dir = await view(tail.getUint32(i2 + 16, true), tail.getUint32(i2 + 12, true));
  let p2 = 0, total = 0, files = [];
  for (let n2 = 0; n2 < tail.getUint16(i2 + 10, true); n2++) {
    if (dir.getUint32(p2, true) !== 33639248) throw Error("ZIP kaydı");
    const u = (k) => dir.getUint16(p2 + k, true), l2 = (k) => dir.getUint32(p2 + k, true);
    const name = new TextDecoder(u(8) & 2048 ? "utf-8" : "windows-1254").decode(new Uint8Array(dir.buffer, p2 + 46, u(28))).split(/[\\/]/).pop();
    if (/\.sfcht$/i.test(name)) {
      const offset = l2(42), method = u(10), len = l2(20), raw = l2(24), crc = l2(16);
      if (u(8) & 1 || ![0, 8].includes(method) || len > 2e7 || raw > 2e7 || (total += raw) > 64e6) throw Error("ZIP sınırı");
      files.push({ name, async arrayBuffer() {
        const local = await view(offset, 30);
        if (local.getUint32(0, true) !== 67324752) throw Error("ZIP başlığı");
        const start = offset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
        const slice = file.slice(start, start + len);
        const stream = method ? slice.stream().pipeThrough(new DecompressionStream("deflate-raw")) : slice.stream();
        const reader = stream.getReader(), bytes2 = new Uint8Array(raw);
        let j = 0, c = -1;
        for (; ; ) {
          const { done, value } = await reader.read();
          if (done) break;
          if (j + value.length > raw) {
            await reader.cancel();
            throw Error("Boyut uyuşmuyor");
          }
          bytes2.set(value, j);
          j += value.length;
          for (let v of value) {
            c ^= v;
            for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 3988292384 : 0);
          }
        }
        if (j !== raw || ~c >>> 0 !== crc) throw Error("CRC");
        return bytes2.buffer;
      } });
    }
    p2 += 46 + u(28) + u(30) + u(32);
  }
  if (!files.length) throw Error("SFcht bulunamadı");
  return files;
}

export {readSF, chartFiles};
