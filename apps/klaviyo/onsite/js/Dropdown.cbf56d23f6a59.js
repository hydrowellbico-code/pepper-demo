"use strict";(self.webpackChunk_klaviyo_onsite_modules=self.webpackChunk_klaviyo_onsite_modules||[]).push([["6305"],{63779:function(a,b,c){c.d(b,{RZ:function(){return s},S8:function(){return x},g$:function(){return u},i2:function(){return t},q7:function(){return w},tN:function(){return v},xE:function(){return y}});var d=c(91695),e=c.n(d),f=c(51028),g=c(2257),h=c(22230),i=c(45689);function j(a){for(var b=1;b<arguments.length;b++){var c=null!=arguments[b]?arguments[b]:{},d=Object.keys(c);"function"==typeof Object.getOwnPropertySymbols&&(d=d.concat(Object.getOwnPropertySymbols(c).filter(function(a){return Object.getOwnPropertyDescriptor(c,a).enumerable}))),d.forEach(function(b){var d;d=c[b],b in a?Object.defineProperty(a,b,{value:d,enumerable:!0,configurable:!0,writable:!0}):a[b]=d})}return a}function k(a,b){if(null==a)return{};var c,d,e,f={};if("u">typeof Reflect&&Reflect.ownKeys){for(e=0,c=Reflect.ownKeys(a);e<c.length;e++)d=c[e],!(b.indexOf(d)>=0)&&Object.prototype.propertyIsEnumerable.call(a,d)&&(f[d]=a[d]);return f}if(f=function(a,b){if(null==a)return{};var c,d,e={},f=Object.getOwnPropertyNames(a);for(d=0;d<f.length;d++)c=f[d],!(b.indexOf(c)>=0)&&Object.prototype.propertyIsEnumerable.call(a,c)&&(e[c]=a[c]);return e}(a,b),Object.getOwnPropertySymbols)for(e=0,c=Object.getOwnPropertySymbols(a);e<c.length;e++)d=c[e],!(b.indexOf(d)>=0)&&Object.prototype.propertyIsEnumerable.call(a,d)&&(f[d]=a[d]);return f}let l=a=>a,m,n,o,p,q,r,s=e().forwardRef((a,b)=>e().createElement(h.i,j({ref:b,className:(0,f.AH)(m||(m=l`
      &&& {
        & {
          position: relative;
          display: flex;
        }
      }
    `))},a)));s.displayName="DropdownContainer";let t=e().forwardRef((a,b)=>{let[c,...g]=[a,b],{theme:m,formVersionCId:o,isOpen:p,isFocused:q,isValid:r,dropUp:s}=c,t=k(c,["theme","formVersionCId","isOpen","isFocused","isValid","dropUp"]),[u]=g,v=(0,d.useMemo)(()=>({dropdownField:(0,f.AH)(n||(n=l`
          &&& {
            & {
              flex: 1;
              display: flex;
              flex-direction: row;
              justify-content: space-between;
              box-sizing: border-box;
              background-color: ${0};
              padding: 0 8px 0px 16px;
              border: 1px solid;
              border-color: ${0};
              height: ${0}px;
              cursor: pointer;
              ${0}
            }

            &:focus-within {
              outline-width: 2px;
              outline-style: auto;
              outline-color: ${0};
              outline-offset: 0;
            }
          }
        `),m.inputStyles.inputBackgroundColor,(p||q)&&m.inputStyles.border.activeColor||!r&&m.inputStyles.border.errorColor||m.inputStyles.border.defaultColor,m.inputStyles.textStyles.height,s?`
                    border-bottom-right-radius: ${m.inputStyles.borderRadius}px;
                    border-bottom-left-radius: ${m.inputStyles.borderRadius}px;
                    border-top-right-radius: ${p?0:m.inputStyles.borderRadius}px;
                    border-top-left-radius: ${p?0:m.inputStyles.borderRadius}px;
                  `:`
                    border-top-right-radius: ${m.inputStyles.borderRadius}px;
                    border-top-left-radius: ${m.inputStyles.borderRadius}px;
                    border-bottom-right-radius: ${p?0:m.inputStyles.borderRadius}px;
                    border-bottom-left-radius: ${p?0:m.inputStyles.borderRadius}px;
                  `,(0,i.Cj)(m))}),[m,p,q,r,s]);return e().createElement(h.i,j({ref:u,className:v.dropdownField},t))});t.displayName="DropdownField";let u=e().forwardRef((a,b)=>{let[c,...d]=[a,b],{theme:g}=c,i=k(c,["theme"]),[m]=d;return e().createElement(h.$n,j({ref:m,className:(0,f.AH)(o||(o=l`
        &&& {
          & {
            cursor: pointer;
          }
        }
      `))},i))});u.displayName="DropdownToggleButton";let v=e().forwardRef((a,b)=>{let[c,...g]=[a,b],{theme:i,dropUp:m,maxHeight:n,isOpen:o}=c,q=k(c,["theme","dropUp","maxHeight","isOpen"]),[r]=g,s=i.inputStyles.borderRadius>16?16:i.inputStyles.borderRadius,t=(0,d.useMemo)(()=>({items:(0,f.AH)(p||(p=l`
        &&& {
          & {
            background-color: #ffffff;
            box-sizing: border-box;
            width: 100%;
            max-height: ${0}px;
            position: absolute;
            overflow-y: auto;
            z-index: 2;
            ${0}
          }
        }
      `),n,m?`
                  border-width: ${o?"1px 1px 0 1px":0};
                  border-style: solid;
                  border-color: ${i.inputStyles.border.activeColor};
                  bottom: 100%;
                  border-top-right-radius: ${s}px;
                  border-top-left-radius: ${s}px;
                `:`
                  border-width: ${o?"0 1px 1px 1px":0};
                  border-style: solid;
                  border-color: ${i.inputStyles.border.activeColor};
                  top: 100%;
                  border-bottom-right-radius: ${s}px;
                  border-bottom-left-radius: ${s}px;
                `)}),[i,m,n,o,s]);return e().createElement(h.i,j({ref:r,className:t.items},q))});v.displayName="Items";let w=e().forwardRef((a,b)=>{let[c,...m]=[a,b],{theme:n,formVersionCId:o,selected:p}=c,r=k(c,["theme","formVersionCId","selected"]),[s]=m,t=(0,d.useMemo)(()=>{let a=(0,i.Aj)(n.inputStyles,"input");return{item:(0,f.AH)(q||(q=l`
        &&& {
          & {
            padding: 8px;
            user-select: none;
            cursor: pointer;
            color: ${0};
            font-family: ${0};
            font-size: ${0};
            font-weight: ${0};
            letter-spacing: ${0}px;
            background-color: ${0};
            ${0}
          }
        }
      `),a.color,a.fontFamily,a.fontSize,a.fontWeight,a.letterSpacing,n.inputStyles.inputBackgroundColor,p?`background-color: ${(0,g.Ay)(n.inputStyles.inputBackgroundColor)};`:"")}},[n,p]);return e().createElement(h.i,j({ref:s,className:t.item},r))});w.displayName="Item";let x=e().forwardRef((a,b)=>{let[c,...g]=[a,b],{theme:m,formVersionCId:n}=c,o=k(c,["theme","formVersionCId"]),[p]=g,q=(0,d.useMemo)(()=>{let a=(0,i.Aj)(m.inputStyles,"input"),b=(0,i.Aj)(m.inputStyles,"placeholder");return{input:(0,f.AH)(r||(r=l`
        &&& {
          & {
            border: none;
            flex: 1;
            cursor: pointer;
            color: ${0};
            font-family: ${0};
            font-size: ${0};
            font-weight: ${0};
            letter-spacing: ${0}px;
          }

          &::placeholder {
            color: ${0};
            font-family: ${0};
            font-size: ${0};
            font-weight: ${0};
            letter-spacing: ${0}px;
          }
          &:focus-visible {
            outline: 0; // focus state handled with DropdownField :focus-within
          }
        }
      `),a.color,a.fontFamily,a.fontSize,a.fontWeight,a.letterSpacing,b.color,b.fontFamily,b.fontSize,b.fontWeight,b.letterSpacing)}},[m]);return e().createElement(h.pd,j({ref:p,className:q.input},o))});x.displayName="DropdownInput";let y=a=>{let{className:b="",isOpen:c,fill:d}=a,f=k(a,["className","isOpen","fill"]);return e().createElement("svg",j({style:{fill:d},height:"20",width:"20",viewBox:"0 0 20 20","aria-hidden":"true",focusable:"false",className:b,transform:c?"rotate(180)":""},f),e().createElement("path",{d:"M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z"}))}},61484:function(a,b,c){c.r(b),c.d(b,{default:function(){return x}});var d=c(91695),e=c.n(d),f=c(31292),g=c(25405),h=c(11304),i=c(51028),j=c(22230),k=c(14020),l=c(3968),m=c(63779),n=c(57038),o=c(51150),p=c(88938),q=c(31144);function r(a){for(var b=1;b<arguments.length;b++){var c=null!=arguments[b]?arguments[b]:{},d=Object.keys(c);"function"==typeof Object.getOwnPropertySymbols&&(d=d.concat(Object.getOwnPropertySymbols(c).filter(function(a){return Object.getOwnPropertyDescriptor(c,a).enumerable}))),d.forEach(function(b){var d;d=c[b],b in a?Object.defineProperty(a,b,{value:d,enumerable:!0,configurable:!0,writable:!0}):a[b]=d})}return a}function s(a,b){return b=null!=b?b:{},Object.getOwnPropertyDescriptors?Object.defineProperties(a,Object.getOwnPropertyDescriptors(b)):(function(a,b){var c=Object.keys(a);if(Object.getOwnPropertySymbols){var d=Object.getOwnPropertySymbols(a);c.push.apply(c,d)}return c})(Object(b)).forEach(function(c){Object.defineProperty(a,c,Object.getOwnPropertyDescriptor(b,c))}),a}function t(a,b){if(null==a)return{};var c,d,e,f={};if("u">typeof Reflect&&Reflect.ownKeys){for(e=0,c=Reflect.ownKeys(a);e<c.length;e++)d=c[e],!(b.indexOf(d)>=0)&&Object.prototype.propertyIsEnumerable.call(a,d)&&(f[d]=a[d]);return f}if(f=function(a,b){if(null==a)return{};var c,d,e={},f=Object.getOwnPropertyNames(a);for(d=0;d<f.length;d++)c=f[d],!(b.indexOf(c)>=0)&&Object.prototype.propertyIsEnumerable.call(a,c)&&(e[c]=a[c]);return e}(a,b),Object.getOwnPropertySymbols)for(e=0,c=Object.getOwnPropertySymbols(a);e<c.length;e++)d=c[e],!(b.indexOf(d)>=0)&&Object.prototype.propertyIsEnumerable.call(a,d)&&(f[d]=a[d]);return f}let u=a=>a,v,w;var x=({componentId:a,formVersionCId:b,theme:c,a11yIdentifierBlock:x,a11yIdentifierStyles:y})=>{var z;let A=(0,d.useRef)(null),{current:B}=(0,d.useRef)((0,h.A)("klaviyo_ariaid_")),C=(0,o.Ay)(a=>!!a.onsiteState.client.isDesignWorkflow),D=(0,o.Ay)(c=>{var d;let e=null==(d=c.onsiteState.openFormVersions[b])?void 0:d.components[a];return!!c.onsiteState.client.isDesignWorkflow||!e||e.valid||void 0===e.valid}),E=(0,o.Ay)(c=>{var d,e;return null==(e=c.onsiteState.openFormVersions[b])||null==(d=e.components[a])?void 0:d.metadata},f.x),F=(0,o.Ay)(c=>{var d,e;return null==(e=c.onsiteState.openFormVersions[b])||null==(d=e.components[a])?void 0:d.validationErrorType}),G=(0,o.Ay)(c=>(0,q.p0)(c,b,a)),H=(0,o.Ay)(b=>{var c,d;return null==(d=b.formsState.components[a])||null==(c=d.data)?void 0:c.classname}),I=(0,o.Ay)(b=>{var c,d;return null==(d=b.formsState.components[a])||null==(c=d.data)?void 0:c.required}),J=(0,o.Ay)(b=>{var c,d;return null==(d=b.formsState.components[a])||null==(c=d.data)?void 0:c.label}),K=(0,o.Ay)(b=>{var c,d;return null==(d=b.formsState.components[a])||null==(c=d.data)?void 0:c.showLabel}),L=(0,o.Ay)(b=>{var c,d;return null==(d=b.formsState.components[a])||null==(c=d.data)?void 0:c.placeholder}),M=(0,o.Ay)(b=>{var c,d;return(null==(d=b.formsState.components[a])||null==(c=d.data)?void 0:c.options)||[]},f.x),[N,O]=(0,d.useState)(M),P=!1,Q=A.current;Q&&(P=window.innerHeight-Q.getBoundingClientRect().bottom<160),(0,d.useEffect)(()=>{C||(0,n.P_)({formVersionCId:b,componentId:a})},[C,b,a]);let{isOpen:R,getToggleButtonProps:S,getLabelProps:T,getMenuProps:U,getInputProps:V,getComboboxProps:W,getItemProps:X,inputValue:Y,highlightedIndex:Z}=(0,g.Bp)({items:N,itemToString:a=>(null==a?void 0:a.label)||"",onSelectedItemChange:({selectedItem:c,type:d})=>{(0,p.Y)();let{value:e,label:f}=c||{};if((0,n.oW)({componentId:a,formVersionCId:b,value:e||f}),d!==g.Bp.stateChangeTypes.InputBlur){var h;null==(h=A.current)||h.focus()}}}),$=W(),{ref:_}=$,aa=t($,["ref"]),ab=V({ref:a=>(A.current=a,a)}),{onBlur:ac,onKeyDown:ad}=ab,ae=t(ab,["onBlur","onKeyDown"]),af=S(),ag=()=>{if(-1===Z){(0,p.Y)();let c=N.find(a=>a.label.toLowerCase()===Y.toLowerCase());(0,n.oW)({componentId:a,formVersionCId:b,value:(null==c?void 0:c.value)||(null==c?void 0:c.label)||""})}};(0,d.useEffect)(()=>{O(M.filter(a=>a.label.toLowerCase().startsWith(Y.toLowerCase())))},[Y,M]);let ah=(0,d.useMemo)(()=>({component:(0,i.AH)(v||(v=u`
        &&& {
          & {
            width: 100%;
            align-self: flex-end;
          }
        }
      `)),label:(0,i.AH)(w||(w=u`
        &&& {
          & {
            ${0};
          }
        }
      `),null===J?"display: none":"")}),[J]);return e().createElement(j.i,{className:`${ah.component} ${null!=H?H:"klaviyo-dropdown"}`,a11yIdentifier:x},e().createElement(j.i,null,e().createElement(l.A,s(r({className:ah.label,a11yIdentifier:y,theme:c},T()),{showLabel:void 0===K&&!!J||K}),J),e().createElement(m.RZ,{ref:_},e().createElement(m.i2,{a11yIdentifier:y,theme:c,isValid:D,isOpen:R,isFocused:(null==(z=document.activeElement)?void 0:z.id)===ae.id,formVersionCId:b,dropUp:P},e().createElement(m.S8,s(r({},aa,ae),{"aria-label":J?void 0:L,"aria-required":I||void 0,"aria-invalid":!D,"aria-describedby":D?void 0:B,theme:c,formVersionCId:b,tabIndex:C?-1:0,placeholder:L,onBlur:a=>{ac(a),ag()},onKeyDown:a=>{ad(a),"Escape"===a.key&&R&&a.stopPropagation(),"Enter"===a.key&&ag()},onClick:af.onClick,a11yIdentifier:y})),e().createElement(m.g$,s(r({theme:c,type:"button",focusable:!1},af),{"aria-controls":aa["aria-controls"],a11yIdentifier:x,"aria-label":"Show Options"}),e().createElement(m.xE,{tabIndex:-1,isOpen:R,fill:c.inputStyles.border.defaultColor}))),e().createElement(m.tN,s(r({theme:c,maxHeight:150,dropUp:P,isOpen:R},U()),{tabIndex:-1,onMouseDown:a=>a.preventDefault(),a11yIdentifier:y}),R&&0===N.length&&e().createElement(m.q7,r({a11yIdentifier:y,theme:c},X({key:"no-results",disabled:!0,index:0,item:{label:"",value:""}})),"No results found"),R&&N.map((a,b)=>e().createElement(m.q7,s(r({key:a.label,theme:c},X({item:a,index:b})),{selected:Z===b,a11yIdentifier:y}),a.label))))),!C&&e().createElement(k.A,{theme:c,formVersionCId:b,componentAriaID:B,metadata:E,validationErrorType:F,validationErrorMessage:G,a11yIdentifier:y}))}}}]);