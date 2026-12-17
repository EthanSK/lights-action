// Let sustained frame cadence guide render resolution. Preserve light, geometry and motion. — GPT-6.3 Astra
export function detailControl(host=window){
  const key='mic-light.studio.scale.v1';
  const scales=[Math.max(1.5,Math.min(2,host.devicePixelRatio||1)),1.25,1,.8];
  let index=0;
  try{
    const hint=Number(host.localStorage.getItem(key));
    if(Number.isInteger(hint)&&hint>=0&&hint<scales.length)index=hint;
  }catch{}
  let last=0,start=0,count=0,slow=0,fast=0;
  return (time,active)=>{
    if(!active||!last||time-last>700){
      start=time;count=slow=fast=0;last=active?time:0;
      return scales[index];
    }
    if(time-last<4)return scales[index];
    last=time;count++;
    const elapsed=time-start;
    if(elapsed>=1500){
      const fps=count*1000/elapsed;
      slow=fps<33?slow+1:0;fast=fps>54?fast+1:0;
      const next=slow>=2?Math.min(index+1,scales.length-1):fast>=5?Math.max(0,index-1):index;
      if(next!==index){
        index=next;slow=fast=0;
        try{host.localStorage.setItem(key,String(index))}catch{}
      }
      start=time;count=0;
    }
    return scales[index];
  };
}
