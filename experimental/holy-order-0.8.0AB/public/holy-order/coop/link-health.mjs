// A local hint, never an authority for game state or reconnection.
export function createLinkHealth({slowMs=150,clearMs=120,staleMs=6500}={}){
  let opened=null,last=null,samples=0,high=0,low=0,slow=false;
  return {
    reset(at=null){opened=at;last=null;samples=high=low=0;slow=false;},
    receive(at,ms){
      if(opened===null||!Number.isFinite(at)||at<(last??opened)||!Number.isFinite(ms)||ms<0)return;
      last=at;samples++;
      if(ms>=slowMs){high++;low=0;if(high>=2)slow=true;}
      else if(ms<=clearMs){low++;high=0;if(low>=2)slow=false;}
      else {high=low=0;}
    },
    state(at){
      if(opened===null)return 'offline';
      if(at-(last??opened)>=staleMs)return 'stale';
      return slow?'slow':samples>=2?'good':'checking';
    },
  };
}
