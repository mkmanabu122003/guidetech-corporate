 function download(name,blob){
   const a=document.createElement('a');
   a.href=URL.createObjectURL(blob);
   a.download=name;
   a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }

 // OOXML package, stored ZIP entries (no external scripts or network).
 function zip(files){
   const parts=[], directory=[];
   const le=(n,size=4)=>Uint8Array.from({length:size},(_,i)=>n>>>(8*i));
   const u16=n=>le(n,2);
   const bytes=s=>new TextEncoder().encode(s);
   let offset=0;
   for(const [path,content] of Object.entries(files)){
     const name=bytes(path), data=bytes(content);
     let crc=-1;
     for(const byte of data){
       crc ^= byte;
       for(let i=0;i<8;i++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
     }
     const info=[u16(20),u16(0),u16(0),u16(0),u16(33),le(~crc),le(data.length),le(data.length),u16(name.length),u16(0)];
     parts.push(le(0x04034b50),...info,name,data);
     directory.push(le(0x02014b50),u16(20),...info,u16(0),u16(0),u16(0),le(0),le(offset),name);
     offset+=30+name.length+data.length;
   }
   const count=Object.keys(files).length;
   return new Blob([...parts,...directory,le(0x06054b50),le(0),u16(count),u16(count),le(directory.reduce((s,b)=>s+b.length,0)),le(offset),u16(0)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
export {download,zip};
