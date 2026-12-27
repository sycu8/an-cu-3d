export const labels = {
  width:"Rộng món đồ", depth:"Sâu món đồ", space:"Rộng chỗ đặt",
  length:"Sâu chỗ đặt", clearance:"Lối đi phía trước cần chừa"
};
export const emptySize={width:"",depth:"",space:"",length:"",clearance:""};
export type Size = typeof emptySize;
export function checkSize(size:Size) {
  if(Object.entries(size).some(([key,s])=>!s.trim()||!Number.isFinite(+s)||+s<0||+s>10000||(+s===0&&key!=="clearance")))return null;
  const across=+size.space-Number(size.width);
  const front=+size.length-Number(size.depth)-Number(size.clearance);
  return {across,front,ok:across>=0&&front>=0};
}

export function metric(name:"open"|"plan"|"analysis"|"try-3d"|"fallback"){
  if(navigator.doNotTrack==="1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl))return;
  // Anonymous fixed paths only. Never forward the unit URL or any form inputs.
  void fetch("/api/grand-park/events/"+name,{credentials:"omit",referrerPolicy:"no-referrer",cache:"no-store"}).catch(()=>{});
}
