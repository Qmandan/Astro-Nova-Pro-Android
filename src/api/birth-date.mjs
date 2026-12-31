// Preserve the civil date. Converting local midnight via UTC can change the birthday.
export function birthDateOf(p={}){
 const raw=String(p.date||p.birthDate||'').normalize('NFKC').replace(/[\u200e\u200f\u202a-\u202e\s]/g,'')
 const parts=/^(\d{1,4})[./-](\d{1,2})[./-](\d{1,4})$/.exec(raw)
 if(!parts)return null
 let [,a,m,b]=parts
 if(a.length===4)[a,b]=[b,a]
 if(a.length>2||b.length!==4)return null
 const date=new Date(Date.UTC(+b,+m-1,+a))
 if(date.getUTCFullYear()!==+b||date.getUTCMonth()!==+m-1||date.getUTCDate()!==+a)return null
 return a.padStart(2,'0')+'.'+m.padStart(2,'0')+'.'+b
}
