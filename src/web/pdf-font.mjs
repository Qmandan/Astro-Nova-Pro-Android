import {regular,bold} from './pdf-font-data.mjs'
const hex=(n,w=4)=>n.toString(16).toUpperCase().padStart(w,'0')
const names={'→':'->','−':'-','☉':'Güneş','☽':'Ay','☿':'Merkür','♀':'Venüs','♂':'Mars','♃':'Jüpiter','♄':'Satürn','♅':'Uranüs','♆':'Neptün','♇':'Plüton','☌':'Kavuşum','☍':'Karşıt','□':'Kare','△':'Üçgen','⚹':'Sekstil','⚻':'Quincunx','☊':'Kuzey Ay Düğümü','☋':'Güney Ay Düğümü'}
function font(data,name){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer),u=p=>v.getUint16(p),s=p=>v.getInt16(p),n=p=>v.getUint32(p),tables={}
 for(let i=0;i<u(4);i++){const p=12+i*16;tables[String.fromCharCode(...bytes.slice(p,p+4))]=n(p+8)}
 const c=tables.cmap,sub=[]
 for(let i=0;i<u(c+2);i++){const p=c+n(c+4+i*8+4);if([4,12].includes(u(p)))sub.push(p)}
 sub.sort((a,b)=>u(b)-u(a))
 function glyph(cp){for(const p of sub){if(u(p)===12){let lo=0,hi=n(p+12)-1;while(lo<=hi){const m=(lo+hi)>>1,q=p+16+12*m;if(cp<n(q))hi=m-1;else if(cp>n(q+4))lo=m+1;else return n(q+8)+cp-n(q)}}else if(cp<=65535){const k=u(p+6)/2,e=p+14,a=e+2*k+2,d=a+2*k,r=d+2*k;for(let i=0;i<k;i++){if(cp>u(e+2*i))continue;if(cp<u(a+2*i))break;const off=u(r+2*i);if(!off)return (cp+s(d+2*i))&65535;const g=u(r+2*i+off+2*(cp-u(a+2*i)));return g?(g+s(d+2*i))&65535:0}}}return 0}
 const h=tables.head,hh=tables.hhea,scale=x=>Math.round(x*1000/u(h+18)),width=g=>scale(u(tables.hmtx+4*Math.min(g,u(hh+34)-1)))
 const used=new Map()
 function normalize(value){return Array.from(String(value).normalize('NFC'),ch=>glyph(ch.codePointAt(0))?ch:names[ch]?' '+names[ch]+' ':'[U+'+hex(ch.codePointAt(0))+']').join('')}
 function encode(value){return Array.from(normalize(value),ch=>{const cp=ch.codePointAt(0);if(!used.has(cp))used.set(cp,used.size+1);return hex(used.get(cp))}).join('')}
 function add(obj,stream){const put=x=>{obj.push(x);return obj.length-1},ref=x=>x+' 0 R',bin=Array.from(bytes,b=>hex(b,2)).join('')+'>',file=put('<< /Length '+bin.length+' /Length1 '+bytes.length+' /Filter /ASCIIHexDecode >>\nstream\n'+bin+'\nendstream')
 const desc=put('<< /Type /FontDescriptor /FontName /'+name+' /Flags 32 /FontBBox ['+[36,38,40,42].map(x=>scale(s(h+x))).join(' ')+'] /ItalicAngle 0 /Ascent '+scale(s(hh+4))+' /Descent '+scale(s(hh+6))+' /CapHeight '+scale(s(hh+4))+' /StemV 80 /FontFile2 '+ref(file)+' >>')
 const entries=[...used],gid='0000'+entries.map(([cp])=>hex(glyph(cp))).join('')+'>',mapping=put('<< /Length '+gid.length+' /Filter /ASCIIHexDecode >>\nstream\n'+gid+'\nendstream')
 const cid=put('<< /Type /Font /Subtype /CIDFontType2 /BaseFont /'+name+' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor '+ref(desc)+' /CIDToGIDMap '+ref(mapping)+' /W [1 ['+entries.map(([cp])=>width(glyph(cp))).join(' ')+']] >>')
 const unicode=cp=>cp<=65535?hex(cp):hex(0xD800+((cp-65536)>>10))+hex(0xDC00+((cp-65536)&1023))
 let cm='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /ANPUnicode def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n'
 for(let i=0;i<entries.length;i+=100){const a=entries.slice(i,i+100);cm+=a.length+' beginbfchar\n'+a.map(([cp,id])=>'<'+hex(id)+'> <'+unicode(cp)+'>').join('\n')+'\nendbfchar\n'}
 cm+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend'
 const to=put(stream(cm));return put('<< /Type /Font /Subtype /Type0 /BaseFont /'+name+' /Encoding /Identity-H /DescendantFonts ['+ref(cid)+'] /ToUnicode '+ref(to)+' >>')
 }
 return {encode,normalize,add,measure:(value,size)=>Array.from(normalize(value),ch=>width(glyph(ch.codePointAt(0)))).reduce((a,b)=>a+b,0)*size/1000}
}
export function pdfFonts(){return [font(regular,'NotoSans-Regular'),font(bold,'NotoSans-Bold')]}
