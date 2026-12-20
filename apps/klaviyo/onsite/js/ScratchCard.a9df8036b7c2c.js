"use strict";(self.webpackChunk_klaviyo_onsite_modules=self.webpackChunk_klaviyo_onsite_modules||[]).push([["2894"],{61432:function(a,b,c){c.d(b,{ScratchCardBlock:function(){return J}}),c(679);var d=c(91695),e=c.n(d),f=c(74034),g=c(50152),h=c(31975),i=c(57038),j=c(51150),k=c(89729),l=c(23948),m=c(10471),n=c(72935);c(77398),c(59850);var o=c(51028),p=c(22230),q=c(50116),r=c(97591),s=c(13714),t=c(93152);c(78050);let u=4,v=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),w=a=>a,x,y,z,A,B,C=50,D=20,E=12,F=()=>"u"<typeof window?1:Math.min(3,Math.max(1,window.devicePixelRatio||1)),G=({id:a,revealedHtml:b,promptText:f,promptTextStyles:h,coverColor:i,coverImageSrc:j,fullWidth:k=!1,alignment:l="center",width:m,height:n,borderRadius:G=E,revealThreshold:H=C,brushRadius:I=D,revealLabel:J,isDesignWorkflow:K=!1,coverHidden:L=!1,classname:M,a11yIdentifierBlock:N,onBeforeReveal:O,onRevealed:P,isHandlingAction:Q=!1,onRevealedClick:R})=>{let S=(0,s.g)(`scratch-card-content-${a}`),[T,U]=(0,d.useState)(L),[V,W]=(0,d.useState)(!L),[X,Y]=(0,d.useState)(null),Z=(0,d.useRef)(null),$=(0,d.useRef)(null),_=(0,d.useRef)(null),aa=(0,d.useRef)(null),ab=(0,d.useRef)(null),ac=(0,d.useRef)(null),ad=(0,d.useRef)(!1),ae=(0,d.useRef)(0),af=(0,d.useRef)(0),ag=(0,d.useRef)(!1),ah=(0,d.useRef)(!1),ai=(0,d.useRef)(!1),aj=(0,d.useRef)(!1),ak=(0,d.useRef)(!1),al=(0,d.useRef)(!1),am=(0,d.useRef)(!0),an=(0,d.useRef)(null),ao=(0,d.useRef)(!0);(0,d.useEffect)(()=>{ah.current=L,U(L),W(!L),ag.current=!1},[L]),(0,d.useLayoutEffect)(()=>{let a=Z.current;if(!k||!a)return;let b=()=>{let b=a.clientWidth;b&&Y(Math.round(b))};if(b(),"u"<typeof ResizeObserver)return;let c=new ResizeObserver(b);return c.observe(a),()=>c.disconnect()},[k]);let ap=k&&null!=X?X:m;(0,d.useEffect)(()=>(am.current=!0,()=>{am.current=!1}),[]);let aq=(0,d.useCallback)(a=>{if(!ah.current&&(ah.current=!0,U(!0),ai.current||(ai.current=!0,null==P||P()),a)){var b;null==(b=Z.current)||b.focus()}},[P]),ar=(0,d.useCallback)(a=>{if(!ah.current&&!aj.current&&!ak.current){if(!O)return void aq(a);aj.current=!0,O().then(b=>{b&&am.current?aq(a):ak.current=!0}).catch(()=>{ak.current=!0}).finally(()=>{aj.current=!1})}},[aq,O]),as=null==h?void 0:h.color,at=null==h?void 0:h.fontFamily,au=null==h?void 0:h.fontSize,av=null==h?void 0:h.fontStyle,aw=null==h?void 0:h.fontWeight,ax=(0,d.useCallback)(()=>{let a=_.current;if(!a)return;a.globalCompositeOperation="source-over",a.clearRect(0,0,ap,n),a.fillStyle=i,a.fillRect(0,0,ap,n),((a,{width:b,height:c})=>{let d;if(b<=0||c<=0)return;let e=(d=20614,()=>(d=16807*d%0x7fffffff)/0x7fffffff),f=-.62*c,g=0;for(;g<b-f;){let b=.58>e(),d=b?.04+.09*e():.03+.06*e();a.lineWidth=.5+1.6*e(),a.strokeStyle=b?`rgba(255,255,255,${d})`:`rgba(0,0,0,${d})`,a.beginPath(),a.moveTo(g,0),a.lineTo(g+f,c),a.stroke(),g+=2.5+5.5*e()}})(a,{width:ap,height:n});let b=aa.current;if(b&&a.drawImage(b,0,0,ap,n),f){let b=null!=aw?aw:700,c=null!=at?at:"Helvetica, Arial, sans-serif",d=null!=av?av:"normal",e=a=>`${d} ${b} ${a}px ${c}`,g=(({requestedFontSize:a,maxWidth:b,measureAtSize:c})=>{if(!Number.isFinite(a)||a<=0||b<=0)return a;let d=c(a);if(!Number.isFinite(d)||d<=0||d<=b)return a;let e=Math.floor(b/d*a);return Math.min(a,Math.max(8,e))})({requestedFontSize:null!=au?au:20,maxWidth:ap-32,measureAtSize:b=>(a.font=e(b),a.measureText(f).width)});a.fillStyle=null!=as?as:"rgba(255,255,255,0.85)",a.font=e(g),a.textAlign="center",a.textBaseline="middle",a.fillText(f,ap/2,n/2)}},[i,n,as,at,au,av,aw,f,ap]);(0,d.useEffect)(()=>{let a=$.current;if(!a)return;let b=a.getContext("2d",{willReadFrequently:!0});if(!b)return void W(!1);if(_.current=b,!ap||ag.current||ah.current)return;let c=F();a.width=Math.round(ap*c),a.height=Math.round(n*c),b.setTransform(c,0,0,c,0,0),ax()},[ap,n,V,ax]),(0,d.useEffect)(()=>{if(!j||"u"<typeof window){aa.current=null;return}let a=!1,b=c=>{let d=new window.Image;c&&(d.crossOrigin="anonymous"),d.onload=()=>{!a&&(aa.current=d,ag.current||ah.current||ax())},d.onerror=()=>{!a&&c&&b(!1)},d.src=j};return b(!0),()=>{a=!0}},[j,ax]),(0,d.useEffect)(()=>{if(!at||!f)return;let a=!1;return(async()=>{let b=at.split(",").map(a=>a.trim()).filter(Boolean);if(0!==b.length){try{let{waitForFontFamilies:a}=await Promise.resolve().then(c.bind(c,72889));await a(b,{weights:[Number(aw)||700]})}catch(a){(0,g.C)(a instanceof Error?a:Error(String(a)),{tags:{feature:"scratch-card-font-loading"}});return}a||ag.current||ah.current||ax()}})().catch(()=>void 0),()=>{a=!0}},[at,aw,f,ax]),(0,d.useEffect)(()=>{if(!T)return;let a=320*!(0,t.O)(),b=window.setTimeout(()=>W(!1),a);return()=>window.clearTimeout(b)},[T]),(0,d.useEffect)(()=>{let a=an.current;a&&a.querySelectorAll("a[href], button, input, select, textarea, [tabindex]").forEach(a=>{T?a.removeAttribute("tabindex"):a.setAttribute("tabindex","-1")})},[T,b]);let ay=(0,d.useCallback)(a=>{var b,c;let d=$.current,e=null==d?void 0:d.getBoundingClientRect(),f=F(),g=d&&(null==e?void 0:e.width)?d.width/f/e.width:1,h=d&&(null==e?void 0:e.height)?d.height/f/e.height:1,i=(a.clientX-(null!=(b=null==e?void 0:e.left)?b:0))*g,j=(a.clientY-(null!=(c=null==e?void 0:e.top)?c:0))*h;return{x:Number.isFinite(i)?i:0,y:Number.isFinite(j)?j:0}},[]),az=(0,d.useCallback)(a=>{let b=_.current;if(!b)return;b.globalCompositeOperation="destination-out",b.strokeStyle="rgba(0,0,0,1)",b.fillStyle="rgba(0,0,0,1)",b.lineCap="round",b.lineJoin="round",b.lineWidth=2*I;let c=ab.current;c&&(b.beginPath(),b.moveTo(c.x,c.y),b.lineTo(a.x,a.y),b.stroke()),b.beginPath(),b.arc(a.x,a.y,I,0,2*Math.PI),b.fill(),ab.current=a,ag.current=!0},[I]),aA=(0,d.useCallback)(()=>{let a=$.current,b=_.current;if(a&&b&&!ah.current){if(ao.current){let c;try{c=b.getImageData(0,0,a.width,a.height)}catch(a){ao.current=!1}if(c){(({erasedFraction:a,thresholdPercent:b})=>a>=Math.min(100,Math.max(1,b))/100)({erasedFraction:((a,b=u)=>{let c=Math.floor(b);if(!Number.isFinite(c)||c<1)return 0;let d=4*c,e=0,f=0;for(let b=3;b<a.length;b+=d){var g;e+=1,(null!=(g=a[b])?g:0)<=16&&(f+=1)}return 0===e?0:f/e})(c.data,u),thresholdPercent:H})&&ar(!1);return}}af.current>=(ap+n)*2&&ar(!1)}},[ap,n,ar,H]),aB=(0,d.useCallback)(a=>{if(ah.current||0!==a.button)return;null==a.currentTarget.setPointerCapture||a.currentTarget.setPointerCapture.call(a.currentTarget,a.pointerId);let b=ay(a);ac.current=b,ab.current=null,ak.current=!1,ad.current=!1,ae.current=0,az(b)},[az,ay]),aC=(0,d.useCallback)(()=>{ac.current&&(aA(),ac.current=null,ab.current=null)},[aA]),aD=(0,d.useCallback)(a=>{var b;let c=ac.current;if(ah.current||!c)return;if(0===a.buttons)return void aC();let d=ay(a);af.current+=v(null!=(b=ab.current)?b:d,d),v(c,d)>6&&(ad.current=!0),az(d),ae.current+=1,ae.current%8==0&&aA()},[aA,az,aC,ay]),aE=(0,d.useCallback)(a=>{if(ah.current)return;let b=0===a.detail;b&&(ak.current=!1),(b||!ad.current)&&ar(b),ad.current=!1},[ar]),aF=(0,d.useCallback)(a=>{al.current=0===a.button},[]),aG=(0,d.useCallback)(a=>{(0===a.detail||al.current)&&(null==R||R()),al.current=!1},[R]),aH=(0,d.useMemo)(()=>({container:(0,o.AH)(x||(x=w`
        &&& {
          & {
            position: relative;
            width: ${0};
            height: ${0}px;
            margin-left: ${0};
            margin-right: ${0};
            border-radius: ${0}px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          &:focus {
            outline: none;
          }
        }
      `),k?"100%":`${m}px`,n,k||"left"===l?"0":"auto",k||"right"===l?"0":"auto",G),cover:(0,o.AH)(y||(y=w`
        &&& {
          & {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            border-radius: ${0}px;
            opacity: 1;
          }

          @media (prefers-reduced-motion: no-preference) {
            & {
              transition: opacity ${0}ms ease-out;
            }
          }

          @media (forced-colors: active) {
            & {
              display: none;
            }
          }
        }
      `),G,320),coverHidden:(0,o.AH)(z||(z=w`
        &&& {
          & {
            opacity: 0;
          }
        }
      `)),revealControl:(0,o.AH)(A||(A=w`
        &&& {
          & {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            padding: 0;
            border: none;
            background: transparent;
            cursor: pointer;
            touch-action: none;
          }

          /* The control fills the card, and the card clips its overflow, so a
             ring drawn outside the border box is invisible. Inset it instead. */
          &:focus-visible {
            outline: 2px solid Highlight;
            outline-offset: -3px;
            border-radius: ${0}px;
          }

          /* The canvas hides in forced-colors; this must not go with it, as it
             is the only way to run the card's action. It stays transparent:
             a filled layer would hide the offer it sits over. */
          @media (forced-colors: active) {
            & {
              border: 2px solid ButtonBorder;
            }
          }
        }
      `),null!=G?G:E),revealedControl:(0,o.AH)(B||(B=w`
        &&& {
          & {
            touch-action: auto;
          }
        }
      `))}),[l,G,k,n,m]);return e().createElement(p.i,{ref:Z,tabIndex:-1,"data-testid":"scratch-card",className:`${Q?"klaviyo-spinner ":""}${aH.container} ${null!=M?M:"klaviyo-scratch-card"}`,"aria-busy":Q,a11yIdentifier:N},e().createElement("div",{ref:an},e().createElement(r.h,{id:S,html:b,a11yIdentifierBlock:N})),V&&e().createElement("canvas",{ref:$,"aria-hidden":"true","data-testid":"scratch-card-cover",className:`${aH.cover} ${T?aH.coverHidden:""} ${q.zy}`}),!K&&!T&&e().createElement(p.$n,{type:"button","aria-label":J,a11yIdentifier:N,"data-testid":"scratch-card-reveal",className:aH.revealControl,onClick:aE,onPointerDown:aB,onPointerMove:aD,onPointerUp:aC,onPointerCancel:aC}),!K&&T&&R&&e().createElement(p.$n,{type:"button","aria-labelledby":`scratch-card-content-${a}`,a11yIdentifier:N,"data-testid":"scratch-card-revealed-action",className:`${aH.revealControl} ${aH.revealedControl}`,onClick:aG,onPointerDown:aF}))},H=new Set([k.et,k.gr,k.GL,k.CG,k.rj,k._A,k.yq,k.SF]),I=a=>{if("number"==typeof a)return a;if("string"==typeof a){let b=Number.parseFloat(a);return Number.isFinite(b)?b:void 0}},J=({componentId:a,formVersionCId:b,a11yIdentifierBlock:c})=>{var o,p,q;let r=(0,j.Ay)(a=>!!a.onsiteState.client.isDesignWorkflow),s=(0,j.Ay)(a=>!!a.onsiteState.client.isDesignWorkflow&&!!a.onsiteState.client.scratchCardCoverHidden),t=(0,j.Ay)(b=>{var c;return null==(c=b.formsState.components[a])?void 0:c.data}),u=(0,j.Ay)(b=>{var c;return null==(c=b.formsState.components[a])?void 0:c.actionId}),v=(0,j.Ay)(a=>{var b;return a.formsState.actions&&u?null==(b=a.formsState.actions[u])?void 0:b.actionType:void 0}),w=!r&&!!v&&k.bN.has(v),x=!!v&&!H.has(v),y=(0,d.useRef)(void 0);(0,d.useEffect)(()=>()=>{void 0!==y.current&&window.clearTimeout(y.current)},[]);let z=(0,d.useCallback)(async()=>{try{let a=await (0,i.J$)({formVersionCId:b}),c=!(null==a?void 0:a.some(({valid:a})=>!a));return c||(0,m.E)(b),c}catch(a){return a instanceof Error&&(0,g.C)(a,{extra:{formVersionCId:b}}),!1}},[b]),A=(0,d.useCallback)(a=>{if(a){if(!v||!H.has(v))return void a();y.current=window.setTimeout(a,1600)}},[v]),B=(0,h.S)("forms_personalization_hotsetting"),C=null==t||null==(q=t.content)?void 0:q.html,D=(0,d.useMemo)(()=>r||!B?null!=C?C:"":(0,f.g)(null!=C?C:""),[C,r,B]),E=null!=(o=null==t?void 0:t.styling)?o:{},F=null!=(p=E.promptTextStyles)?p:{},J=null==t?void 0:t.promptText;return e().createElement(n.A,{formVersionCId:b,actionId:u},({onClick:b,handlingFormAction:d})=>{var f,g,h,i,j;return e().createElement(G,{id:a,revealedHtml:D,promptText:J,promptTextStyles:{color:F.color,fontFamily:F.fontFamily,fontSize:I(F.fontSize),fontStyle:"italic"===F.fontStyle?"italic":"normal",fontWeight:F.fontWeight},coverColor:null!=(f=E.coverColor)?f:"rgba(201,166,70,1)",coverImageSrc:null==(j=E.backgroundImage)?void 0:j.url,fullWidth:null==(g=E.fullWidth)||g,alignment:E.innerAlignment,width:null!=(h=I(E.width))?h:300,height:null!=(i=I(E.height))?i:210,borderRadius:I(E.borderRadius),revealThreshold:null==t?void 0:t.revealThreshold,revealLabel:J||l.Ul,isDesignWorkflow:r,coverHidden:s,classname:null==t?void 0:t.classname,a11yIdentifierBlock:c,onBeforeReveal:w?z:void 0,onRevealed:()=>A(b),isHandlingAction:d,onRevealedClick:x?b:void 0})})}}}]);