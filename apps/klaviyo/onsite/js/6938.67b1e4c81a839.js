"use strict";(self.webpackChunk_klaviyo_onsite_modules=self.webpackChunk_klaviyo_onsite_modules||[]).push([["6938"],{96241:function(a,b,c){c.r(b),c.d(b,{PreviewPanel:function(){return k},createPreviewPanel:function(){return l}});var d=c(91695),e=c.n(d),f=c(51150),g=c(51028);let h=a=>a,i;var j=c(18181);let k=({onExit:a,onOpenForm:b,status:c,state:j,announcement:k})=>{let[l,m]=(0,d.useState)(!1),n=(0,f.Ay)(a=>Object.values(a.onsiteState.openFormVersions).some(a=>a&&!a.closed)),o="active"===j&&!n;return(0,d.useEffect)(()=>{if(l)return;let a=document.documentElement,b=a.style.getPropertyValue("padding-top"),c=a.style.getPropertyPriority("padding-top"),d=parseFloat(getComputedStyle(a).paddingTop)||0;return a.style.setProperty("padding-top",`${d+48}px`,"important"),()=>{a.style.setProperty("padding-top",b,c)}},[l]),e().createElement("aside",{className:(0,g.AH)(i||(i=h`
  /* Storefronts do not load the dashboard theme. Keep the preview theme scoped. */
  --preview-ink: #18181b;
  --preview-ink-hover: #3f3f46;
  --preview-paper: #ffffff;
  --preview-line: #d4d4d8;
  --preview-hover: #f4f4f5;
  --preview-shadow: #0000000a;
  --preview-space: 8px;
  --preview-radius: 8px;
  all: initial;
  position: fixed;
  inset-block-start: 0;
  inset-inline: 0;
  z-index: 2147483647;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: var(--preview-space);
  height: ${0}px;
  padding: 0 max(16px, env(safe-area-inset-right)) 0
    max(16px, env(safe-area-inset-left));
  background: var(--preview-paper);
  border-bottom: 1px solid var(--preview-line);
  box-shadow: 0 1px 0 var(--preview-shadow);
  font:
    500 14px/1.2 system-ui,
    sans-serif;
  color: var(--preview-ink);
  text-align: start;
  color-scheme: light;

  /* Stack below the Customer Hub preview bar instead of covering it. */
  html.${0} & {
    inset-block-start: ${0}px;
  }

  &&[data-collapsed='true'] {
    inset-block-start: auto;
    inset-block-end: max(16px, env(safe-area-inset-bottom));
    inset-inline-start: auto;
    inset-inline-end: max(
      16px,
      env(safe-area-inset-right),
      env(safe-area-inset-left)
    );
    display: block;
    height: auto;
    padding: var(--preview-space);
    border: 1px solid var(--preview-line);
    border-radius: var(--preview-radius);
  }

  & [hidden] {
    display: none;
  }

  & [data-preview-part='announcement'] {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  & [data-preview-part='title'] {
    grid-column: 2;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: center;
    font:
      600 16px/1.2 system-ui,
      sans-serif;
    color: var(--preview-ink);
  }

  & [data-preview-part='actions'] {
    grid-column: 3;
    justify-self: end;
    display: flex;
    gap: var(--preview-space);
  }

  & button {
    all: unset;
    box-sizing: border-box;
    cursor: pointer;
    min-height: 32px;
    padding: 0 12px;
    border: 1px solid var(--preview-line);
    border-radius: var(--preview-radius);
    font:
      600 14px/30px system-ui,
      sans-serif;
    text-align: center;
    white-space: nowrap;
  }

  & button:focus-visible {
    outline: 2px solid var(--preview-ink);
    outline-offset: 2px;
  }

  & [data-preview-part='open'] {
    background: var(--preview-paper);
    color: var(--preview-ink);
  }

  & [data-preview-part='open']:hover:not(:disabled) {
    background: var(--preview-hover);
  }

  & [data-preview-part='open']:disabled {
    cursor: default;
    opacity: 0.5;
  }

  & [data-preview-part='exit'] {
    background: var(--preview-ink);
    border-color: var(--preview-ink);
    color: var(--preview-paper);
  }

  & [data-preview-part='exit']:hover {
    background: var(--preview-ink-hover);
    border-color: var(--preview-ink-hover);
  }

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr) auto;

    & [data-preview-part='title'] {
      grid-column: 1;
      text-align: start;
      font-size: 14px;
    }

    & [data-preview-part='actions'] {
      grid-column: 2;
    }

    & button {
      padding: 0 10px;
      font-size: 13px;
    }
  }
`),48,"klaviyo-hub-preview",48),"aria-label":"Klaviyo draft preview","data-state":j,"data-collapsed":l},e().createElement("span",{"data-preview-part":"title",title:c,hidden:l},"active"===j?"Preview mode":c),e().createElement("div",{"data-preview-part":"actions"},e().createElement("button",{type:"button","data-preview-part":"open",disabled:!o,onClick:b,hidden:l},"Open form"),e().createElement("button",{type:"button","data-preview-part":"exit",onClick:a,hidden:l},"Exit preview"),e().createElement("button",{type:"button","data-preview-part":"toggle","aria-label":l?"Show preview bar":"Hide preview bar","aria-expanded":!l,onMouseDown:a=>a.stopPropagation(),onTouchStart:a=>a.stopPropagation(),onClick:()=>m(a=>!a)},l?"Show preview bar":"Hide")),e().createElement("span",{"data-preview-part":"announcement",role:"status","aria-live":"polite"},k))},l=(a,b)=>{let c={onExit:a,onOpenForm:b,status:"Loading your draft\u2026",state:"loading",announcement:""};return j.p.setState({panel:c}),{setStatus:(a,b)=>{if(j.p.getState().panel===c&&(c.status!==a||c.state!==b||c.announcement!==a)){var d,e;d=function(a){for(var b=1;b<arguments.length;b++){var c=null!=arguments[b]?arguments[b]:{},d=Object.keys(c);"function"==typeof Object.getOwnPropertySymbols&&(d=d.concat(Object.getOwnPropertySymbols(c).filter(function(a){return Object.getOwnPropertyDescriptor(c,a).enumerable}))),d.forEach(function(b){var d;d=c[b],b in a?Object.defineProperty(a,b,{value:d,enumerable:!0,configurable:!0,writable:!0}):a[b]=d})}return a}({},c),e=e={status:a,state:b,announcement:a},Object.getOwnPropertyDescriptors?Object.defineProperties(d,Object.getOwnPropertyDescriptors(e)):(function(a,b){var c=Object.keys(a);if(Object.getOwnPropertySymbols){var d=Object.getOwnPropertySymbols(a);c.push.apply(c,d)}return c})(Object(e)).forEach(function(a){Object.defineProperty(d,a,Object.getOwnPropertyDescriptor(e,a))}),c=d,j.p.setState({panel:c})}},destroy:()=>{j.p.getState().panel===c&&j.p.setState({panel:null})}}}}}]);