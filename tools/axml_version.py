# axml_version.py <AndroidManifest.xml binario> <versionCode> <versionName mismo largo>
import struct, sys
p, vc, vn = sys.argv[1], int(sys.argv[2]), sys.argv[3]
b = bytearray(open(p, 'rb').read())
# string pool
assert struct.unpack_from('<H', b, 8)[0] == 0x0001
sp_size = struct.unpack_from('<I', b, 12)[0]; n = struct.unpack_from('<I', b, 16)[0]; flags = struct.unpack_from('<I', b, 24)[0]; sstart = struct.unpack_from('<I', b, 28)[0]
utf8 = bool(flags & 0x100); offs = [struct.unpack_from('<I', b, 36 + 4 * i)[0] for i in range(n)]
def getstr(i):
    o = 8 + sstart + offs[i]
    if utf8:
        l = b[o]; o += 1
        if l & 0x80: o += 1
        bl = b[o]; o += 1
        if bl & 0x80: bl = ((bl & 0x7f) << 8) | b[o]; o += 1
        return bytes(b[o:o + bl]).decode('utf8'), o, 'u8'
    l = struct.unpack_from('<H', b, o)[0]; return bytes(b[o + 2:o + 2 + l * 2]).decode('utf-16le'), o + 2, 'u16'
# resource map
o = 8 + sp_size; assert struct.unpack_from('<H', b, o)[0] == 0x0180; rm_size = struct.unpack_from('<I', b, o + 4)[0]
ids = [struct.unpack_from('<I', b, o + 8 + 4 * i)[0] for i in range((rm_size - 8) // 4)]
o += rm_size; hecho = set()
while o < len(b):
    t, hs, sz = struct.unpack_from('<HHI', b, o)
    if t == 0x0102:  # start element
        ac = struct.unpack_from('<H', b, o + 28)[0]; a0 = o + 16 + struct.unpack_from('<H', b, o + 24)[0]
        for k in range(ac):
            ao = a0 + 20 * k; name = struct.unpack_from('<I', b, ao + 4)[0]; raw = struct.unpack_from('<i', b, ao + 8)[0]
            rid = ids[name] if name < len(ids) else None
            if rid == 0x0101021b: struct.pack_into('<I', b, ao + 16, vc); hecho.add('versionCode')
            if rid == 0x0101021c:
                si = struct.unpack_from('<I', b, ao + 16)[0]; s, so, kind = getstr(si); assert len(s) == len(vn), (s, vn)
                if kind == 'u8': b[so:so + len(vn)] = vn.encode('utf8')
                else: b[so:so + 2 * len(vn)] = vn.encode('utf-16le')
                hecho.add('versionName:' + s + '->' + vn)
    o += sz
open(p, 'wb').write(b); print(hecho)
