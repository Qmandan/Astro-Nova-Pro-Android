// UI-only disclosure state. Never persists chart data or changes calculations.
const panelSelector='details[data-u-selection-panel]';
const controlSelector='input[data-u], input[data-dv], button[data-ua-mode]';
const controlKey=el=>el?.dataset?.u!=null?'u:'+el.dataset.u:
 el?.dataset?.dv!=null?'dv:'+el.dataset.dv:
 el?.dataset?.uaMode!=null?'mode:'+el.dataset.uaMode:null;

export function captureUranianSelectionUI(root){
 if(!root)return null;
 const panels=new Map(Array.from(root.querySelectorAll(panelSelector),el=>[el.dataset.uSelectionPanel,el.open]));
 if(!panels.size)return null;
 const doc=root.ownerDocument,active=doc?.activeElement;
 const key=active&&root.contains(active)?controlKey(active):null;
 const view=doc?.defaultView;
 return {panels,key,scroll:key&&view?{x:view.scrollX,y:view.scrollY}:null};
}

export function restoreUranianSelectionUI(root,state){
 if(!root||!state)return;
 for(const el of root.querySelectorAll(panelSelector)){
  const key=el.dataset.uSelectionPanel;
  if(state.panels.has(key))el.open=state.panels.get(key);
 }
 if(!state.key)return;
 const active=Array.from(root.querySelectorAll(controlSelector)).find(el=>controlKey(el)===state.key);
 if(active&&!active.disabled)active.focus({preventScroll:true});
 const view=root.ownerDocument?.defaultView;
 if(view&&state.scroll&&(view.scrollX!==state.scroll.x||view.scrollY!==state.scroll.y))
  view.scrollTo(state.scroll.x,state.scroll.y);
}
