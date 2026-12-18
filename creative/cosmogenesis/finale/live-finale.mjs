import React,{useEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {StellarRemnant} from './stellar-remnant.mjs';

function LiveFinale(){
  const root=useRef(null);
  useEffect(()=>{
    const element=root.current;
    const stage=element.closest('#event-horizon');
    const svg=element.querySelector('svg');
    const preference=matchMedia('(prefers-reduced-motion: reduce)');
    const button=document.querySelector('#motion-control');
    let visible=false;
    function sync(){
      if(!visible||document.hidden||preference.matches||button?.getAttribute('aria-pressed')==='true')svg.pauseAnimations?.();
      else svg.unpauseAnimations?.();
    }
    const onView=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    const onControl=new MutationObserver(sync);
    onView.observe(stage);
    if(button)onControl.observe(button,{attributeFilter:['aria-pressed']});
    preference.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    sync();
    stage.classList.add('react-finale-ready');
    return ()=>{
      onView.disconnect();onControl.disconnect();
      preference.removeEventListener('change',sync);
      document.removeEventListener('visibilitychange',sync);
      stage.classList.remove('react-finale-ready');
    };
  },[]);
  return React.createElement('div',{ref:root},React.createElement(StellarRemnant,{prefix:'hosted-remnant'}));
}
const mount=document.querySelector('#stellar-react');
if(mount)createRoot(mount).render(React.createElement(LiveFinale));
