class UpsellProduct extends HTMLElement{constructor(){super(),this.data=JSON.parse(this.querySelector('[type="application/json"]').textContent),this.sizes=this.data?.options?.find((t=>t.name.toLowerCase()==="size")),this.variants=this?.data?.variants||[],this.form=this.querySelector("form"),this.variantToAdd=this.form?.querySelector("[name=id]"),this.selectorContainer=this.form?.querySelector(".js-selectors"),this.button=this.form?.querySelector("button"),this.place=this.dataset?.place}sizeTransform(t){return t.match(/\D+|\d+/g)}toggleDisabledOptions(t){const e=t.target.value,s=this.variants.reduce(((t2,s2)=>{const i2=s2[`option${this.sizes.position}`].replace(e,"");return this.sizeTransform(s2[`option${this.sizes.position}`]).indexOf(e)!==-1&&s2?.available&&(t2=[...t2,i2]),t2}),[]);[...this.selectors].find((e2=>e2!=t.target))?.querySelectorAll("option")?.forEach((t2=>{t2.disabled=s.indexOf(t2.value)===-1}))}onChangeHandler(t){t.preventDefault(),this.toggleDisabledOptions(t);const e=[...this.selectors].map((t2=>t2.value)).join(""),s=this.variants.find((t2=>t2[`option${this.sizes.position}`]===e&&t2.available));s&&(this.variantToAdd&&(this.variantToAdd.value=s.id),this.button&&(this.button.disabled=!1))}renderSelectors(){if(!this.sizes?.values?.length)return;const t=this.sizes?.values?.reduce(((t2,e2,s2,i)=>{const n=this.sizeTransform(e2),[o,a]=t2;return n.length>1?(o.add(n.shift()),a.add(n.pop())):(a.add(e2),!i[s2+1]&&t2.splice(0,1)),t2}),[new Set,new Set]),e=["BAND","CUP"],s=t.map(((s2,i)=>{const n=[...s2].map((e2=>{const s3=t?.length===1&&this.variants.find((t2=>t2[`option${this.sizes.position}`]===e2&&!t2.available));return`<option value="${e2}"${s3?" disabled":""}>${e2}</option>`})).join("");return`
					<div class="select-container">
						${t?.length>1?`<label class="abc-whyte-bold text-12">${e[i]}</label>`:""}
						<div class="select-wrapper">
						${this.place=="pdp"?`<div class="carrot-wrapper">
							<svg xmlns="http://www.w3.org/2000/svg" width="12" height="7" viewBox="0 0 12 7" fill="none">
								<path d="M1 1L5.83696 5.93379C5.85736 5.95461 5.88242 5.97127 5.91049 5.98268C5.93856 5.9941 5.96899 6 5.99978 6C6.03057 6 6.06101 5.9941 6.08908 5.98268C6.11715 5.97127 6.14221 5.95461 6.16261 5.93379L11 1" stroke="#231F20" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						</div>`:""}
							<select
								name="variant[${i}]"
								class="select rounded-11 text-14"
								aria-label="Select ${e[i]}"
							>
							<option value="none" selected="" hidden="">Select Size</option>
								${n}
							</select>
						</div>
					</div>
          		`})).join("");this.selectorContainer?.insertAdjacentHTML("afterbegin",s),this.form&&(this.form.dataset.layout=t.length),this.selectors=this.form?.querySelectorAll("select")}connectedCallback(){this.renderSelectors(),this.form?.addEventListener("change",this.onChangeHandler.bind(this))}disconnectedCallback(){this.form?.removeEventListener("change",this.onChangeHandler.bind(this))}}customElements.get("upsell-product")||customElements.define("upsell-product",UpsellProduct);
//# sourceMappingURL=/pepper-demo/cdn/shop/t/870/assets/upsell-product.js.map
