const ON_CHANGE_DEBOUNCE_TIMER=300,PUB_SUB_EVENTS={cartUpdate:"cart-update",quantityUpdate:"quantity-update",variantChange:"variant-change",cartError:"cart-error"},GALLERY=[],STOREFRONT={endpoint:`/api/2023-10/graphql.json`,token:(window.theme&&window.theme.storefrontToken)||""},BREAKPOINTS=()=>({desktop:window.matchMedia("(min-width: 990px)").matches,tablet:window.matchMedia("(min-width: 750px)").matches&&window.matchMedia("(max-width: 989px)").matches,mobile:window.matchMedia("(max-width: 749px)").matches}),getCookie=t=>{const n=`; ${document.cookie}`.split(`; ${t}=`);if(n.length===2)return n.pop().split(";").shift()},getDataFromStorefront=(t,n,e)=>{fetch(STOREFRONT.endpoint,{method:"POST",headers:{"X-Shopify-Storefront-Access-Token":STOREFRONT.token,"Content-Type":"application/json"},body:JSON.stringify({query:t})}).then((t2=>{if(!t2.ok)throw new Error(t2.status);return t2.json()})).then((t2=>{if(t2?.errors)throw new Error(JSON.stringify(t2.errors));n(t2.data)})).catch(e)},getProductPriceByHandle=(t,n,e)=>{fetch(`/products/${t}?view=price`).then((t2=>{if(!t2.ok)throw new Error(t2.status);return t2.text()})).then((t2=>{const e2=new DOMParser().parseFromString(t2,"text/html");n(e2)})).catch((t2=>{e(t2)}))},getStorefrontBundleProduct=t=>`
 query @inContext(country: ${Shopify.country}){
	product(id: ${JSON.stringify(`gid://shopify/Product/${t}`)}) {
		id
		handle
		title
		productType
		tags
		options {
			name
			values
		}
		metafield(key: "filters", namespace: "custom") {
			key
			references(first: 20) {
				nodes {
					... on Metaobject {
						id
						 fields {
							value
							key
						 }
					}
				}
			}
		}
		metafields(identifiers: [ { key: "backup_option", namespace: "custom"}, { key: "swatch", namespace: "custom"}, { key: "bundle_items", namespace: "custom"}, {key: "filters", namespace: "custom" }, { key: "custom_collection_images", namespace: "custom" }]) {
			key
			value
			references(first: 20) {
				nodes {
					... on Product {
						id
						handle
						metafield(key: "backup_option", namespace: "custom") {
							key
							value
						}
						variants(first: 50) {
							nodes {
								id
								sku
								availableForSale
								quantityAvailable
								compareAtPrice {
									amount
								}
								price {
									amount
								}
								selectedOptions {
									name
									value
								}
							}
						}
					}
					... on Metaobject {
 						fields {
							value
							key
							reference {
								... on MediaImage {
									previewImage {
										transformedSrc(maxWidth: 40)
									}
								}
								... on Collection {
									id
									handle
								}
							}
						}
					}
				}
			}
		}
	}
}
`,getStorefrontCollection=(t,n=!1)=>`
 query @inContext(country:${Shopify.country}){
	collection(id: ${JSON.stringify(`gid://shopify/Collection/${t}`)}) {
		handle
		products(first: 50) {
			nodes {
				title
				id
				handle
				tags
				${n?"collections(first: 50) { nodes { handle } }":""}
				productType
				options {
					name
					values
				}
				media(first: 20) {
					nodes {
						previewImage {
							id
							src
							altText
						}
					}
				}
                metafield(key: "filters", namespace: "custom") {
                    key
                    references(first: 20) {
						nodes {
							... on Metaobject {
                                id
 								fields {
									value
									key
 								}
							}
						}
					}
                }
				metafields(identifiers: [ { key: "backup_option", namespace: "custom"}, { key: "swatch", namespace: "custom"}, { key: "badges", namespace: "custom"}, { key: "statuses", namespace: "custom" }, { key: "custom_collection_images", namespace: "custom" }, { key: "is_limited", namespace: "custom" }])  {
					key
					value
					references(first: 20) {
						nodes {
							... on Metaobject {
 								fields {
									value
									key
									reference {
										... on MediaImage {
											previewImage {
												transformedSrc(maxWidth: 40)
											}
										}
										... on Collection {
											id
											handle
										}
 									}
									references(first: 20) {
										nodes {
											... on Collection {
												id
												handle
											}
										}
									}
								}
							}
						}
					}
				}
				variants(first: 50) {
					nodes {
						id
						sku
						availableForSale
						quantityAvailable
						compareAtPrice {
							amount
						}
						price {
							amount
						}
						selectedOptions {
							name
							value
						}
					}
				}
			}
		}
	}
}
`;
//# sourceMappingURL=/cdn/shop/t/870/assets/constants.js.map
