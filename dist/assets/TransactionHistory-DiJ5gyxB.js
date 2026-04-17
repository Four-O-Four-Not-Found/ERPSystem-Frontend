import{s as n,j as e,a5 as xe,ad as he,ao as pe,Z as B,Y as ge,a3 as ue,a1 as fe,ap as ve,i as U,X as V,v as ye,a as h,D as je,aq as be}from"./vendor-framework-JnprWJmo.js";import{t,C as G,I as D,B as k,h as W,i as Q,e as Ne,u as we,a as P,P as _e,G as $e,j as O,k as Te,l as Se}from"./index-CW7oDhlW.js";import{u as De}from"./inventoryApi-WjKn0sSI.js";import{aw as S}from"./vendor-Be75pfRI.js";import{e as ke}from"./exportService-B7mAgMsP.js";import"./vendor-utils-CWWlVvOE.js";import"./vendor-supabase--gcI5xhJ.js";import"./vendor-viz-D-y5ilij.js";const Ce=n(G)`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
`,Fe=n.div`
  flex: 1;
  position: relative;
  
  svg {
    position: absolute;
    left: 0.75rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${t.colors.gray[400]};
    pointer-events: none;
  }
`,ze=n.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`,Re=n.button`
  width: 100%;
  text-align: left;
  background-color: ${t.colors.white};
  border-radius: ${t.borderRadius.lg};
  padding: 1.25rem;
  border: 1px solid ${r=>r.selected?t.colors.blue[600]:t.colors.gray[200]};
  box-shadow: ${r=>r.selected?t.shadows.md:"none"};
  transition: all 0.2s ease;
  cursor: pointer;
  
  &:hover {
    border-color: ${r=>r.selected?t.colors.blue[600]:t.colors.gray[300]};
  }
`,Ie=n.div`
  @media (min-width: 1024px) {
    position: sticky;
    top: 1.5rem;
  }
`,Me=n(G)`
  padding: 1.5rem;
`,Pe=n.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  
  h3 {
    font-weight: ${t.typography.fontWeight.semibold};
    color: ${t.colors.gray[900]};
  }
`,Oe=n.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  font-size: 0.875rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid ${t.colors.gray[200]};
  margin-bottom: 1rem;
  
  .label {
    color: ${t.colors.gray[600]};
  }
  
  .value {
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[900]};
    &.mono { font-family: monospace; }
  }
`,We=n.div`
  background-color: ${t.colors.blue[50]};
  border-radius: ${t.borderRadius.lg};
  padding: 1rem;
  font-size: 0.875rem;
  margin-bottom: 1rem;
  
  .title {
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[900]};
    margin-bottom: 0.75rem;
  }
`,Ae=n.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  padding: 0.5rem 0;
  
  &:not(:last-child) {
    border-bottom: 1px solid ${t.colors.gray[100]};
  }
  
  .item-info {
    flex: 1;
  }
  
  .item-name {
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[900]};
  }
  
  .item-meta {
    font-size: 0.75rem;
    color: ${t.colors.gray[500]};
  }
  
  .item-price {
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[900]};
  }
`,Ee=n.div`
  padding-top: 1rem;
  border-top: 1px solid ${t.colors.gray[200]};
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  .label {
    font-weight: ${t.typography.fontWeight.semibold};
    color: ${t.colors.gray[900]};
  }
  
  .value {
    font-size: 1.25rem;
    font-weight: ${t.typography.fontWeight.bold};
    color: ${t.colors.gray[900]};
  }
`,Le=n.button`
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background-color: ${t.colors.blue[600]};
  color: ${t.colors.white};
  border-radius: ${t.borderRadius.full};
  box-shadow: ${t.shadows.lg};
  font-weight: ${t.typography.fontWeight.medium};
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: ${t.colors.blue[700]};
    transform: translateY(-2px);
    box-shadow: ${t.shadows.xl};
  }
`,Y=n.div`
  position: fixed;
  inset: 0;
  background-color: ${t.colors.overlay};
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
`,X=n.div`
  background-color: ${t.colors.white};
  border-radius: ${t.borderRadius.lg};
  padding: 1.5rem;
  max-width: ${r=>r.maxWidth||"56rem"};
  width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: ${t.shadows.xl};
`,He=({searchQuery:r,setSearchQuery:c,filterType:d,setFilterType:m,onOpenTaxModal:l})=>e.jsxs(Ce,{children:[e.jsxs(Fe,{children:[e.jsx(xe,{size:18}),e.jsx(D,{type:"text",placeholder:"Search by order id or cashier_id...",value:r,onChange:x=>c(x.target.value)})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(he,{size:18,className:"text-gray-500"}),e.jsxs("select",{value:d,onChange:x=>m(x.target.value),className:"px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm",children:[e.jsx("option",{value:"all",children:"All Orders"}),e.jsx("option",{value:"instore",children:"In-Store Orders"}),e.jsx("option",{value:"delivery",children:"Delivery Orders"})]}),e.jsxs(k,{variant:"outline",onClick:l,children:[e.jsx(pe,{size:16})," Tax Percentage"]})]})]}),Be=({transactions:r,selectedId:c,onSelect:d,staffInformation:m})=>e.jsx(ze,{children:r.map(l=>{const x=m.find(g=>g.staff_id===l.cashier_id);return e.jsx(Re,{selected:c===l.id,onClick:()=>d(l.id),children:e.jsxs("div",{className:"flex items-start justify-between mb-3",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("span",{className:"font-mono font-semibold text-gray-900",children:l.id}),e.jsxs(W,{variant:l.type==="delivery"?"info":"success",children:[l.type==="delivery"?e.jsx(B,{size:12}):e.jsx(ge,{size:12}),l.type]}),e.jsx(W,{variant:l.is_void?"danger":"success",children:l.is_void?"void":"active"})]}),e.jsxs("div",{className:"flex items-center gap-1 text-sm text-gray-500 mt-2",children:[e.jsx(ue,{size:12}),e.jsx("span",{children:new Date(l.date_time).toLocaleString()})]}),e.jsxs("div",{className:"flex items-center gap-1 text-sm text-gray-600 mt-1",children:[e.jsx(fe,{size:12}),e.jsx("span",{children:x?`${x.firstname} ${x.lastname}`:l.cashier_id})]})]}),e.jsxs("div",{className:"text-right",children:[e.jsx("div",{className:"text-xl font-bold text-gray-900",children:(l.total/100).toFixed(2)}),e.jsxs("div",{className:"text-xs text-gray-500 mt-1",children:[l.items.length," rows"]})]})]})},l.id)})}),Ue=n.div`
  display: flex;
  flex-direction: column;
  items-center: center;
  justify-content: center;
  text-align: center;
  padding: 3rem;
  background-color: ${t.colors.gray[50]};
  border: 2px border-style: dashed ${t.colors.gray[200]};
  border-radius: ${t.borderRadius.xl};
  height: 100%;
  min-height: 300px;
`,Ve=n.div`
  width: 4rem;
  height: 4rem;
  background-color: white;
  border-radius: ${t.borderRadius.full};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  color: ${t.colors.gray[400]};
  box-shadow: ${t.shadows.sm};
`,Ge=n.h3`
  font-size: 1.125rem;
  font-weight: ${t.typography.fontWeight.semibold};
  color: ${t.colors.gray[900]};
  margin-bottom: 0.5rem;
`,Qe=n.p`
  font-size: 0.875rem;
  color: ${t.colors.gray[500]};
  max-width: 250px;
  margin: 0 auto;
`,Ye=({icon:r=ve,title:c,description:d})=>e.jsxs(Ue,{children:[e.jsx(Ve,{children:e.jsx(r,{size:32})}),e.jsx(Ge,{children:c}),e.jsx(Qe,{children:d})]}),Xe=({transaction:r,products:c})=>r?e.jsxs(Me,{children:[e.jsx(Pe,{children:e.jsx("h3",{children:"Transaction Details"})}),e.jsxs("div",{className:"space-y-4",children:[e.jsxs(Oe,{children:[e.jsxs("div",{className:"label",children:[r.type==="delivery"?"order_delivery_id":"order_instore_id",":"]}),e.jsx("div",{className:"value mono",children:r.id}),e.jsx("div",{className:"label",children:"date_time:"}),e.jsx("div",{className:"value",children:new Date(r.date_time).toLocaleString()}),e.jsx("div",{className:"label",children:"cashier_id:"}),e.jsx("div",{className:"value",children:r.cashier_id}),e.jsx("div",{className:"label",children:"is_void:"}),e.jsx("div",{className:r.is_void?"value text-red-700":"value text-emerald-700",children:String(r.is_void)})]}),r.delivery_information&&e.jsxs(We,{children:[e.jsx("div",{className:"title",children:"orders_delivery_informations"}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsx("div",{className:"text-gray-600",children:"recipient:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.recipient}),e.jsx("div",{className:"text-gray-600",children:"phone:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.phone}),e.jsx("div",{className:"text-gray-600",children:"location:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.location}),e.jsx("div",{className:"text-gray-600",children:"distance:"}),e.jsxs("div",{className:"font-medium text-gray-900",children:[r.delivery_information.distance_km," km"]}),e.jsx("div",{className:"text-gray-600",children:"delivery_fee:"}),e.jsxs("div",{className:"font-medium text-gray-900",children:["₱ ",(r.total/100).toFixed(2)]}),e.jsx("div",{className:"text-gray-600",children:"driver:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.driver})]})]}),e.jsxs("div",{children:[e.jsx("h4",{className:"font-medium text-gray-900 mb-3",children:"Items"}),e.jsx("div",{className:"space-y-1",children:r.items.map(d=>{const m=c.find(l=>l.product_id===d.product_id);return e.jsxs(Ae,{children:[e.jsxs("div",{className:"item-info",children:[e.jsx("div",{className:"item-name",children:(m==null?void 0:m.product_name)??"Unknown product"}),e.jsxs("div",{className:"item-meta",children:["item_id ",d.item_id," • product_id ",d.product_id]})]}),e.jsxs("div",{className:"item-price",children:["₱ ",m?(m.price/100).toFixed(2):"-"]})]},`${d.item_id}-${d.product_id}`)})})]}),e.jsxs(Ee,{children:[e.jsx("span",{className:"label",children:"total"}),e.jsxs("span",{className:"value",children:["₱ ",(r.total/100).toFixed(2)]})]})]})]}):e.jsx(Ye,{icon:U,title:"No Transaction Selected",description:"Select a transaction from the list on the left to view itemized details and delivery information."}),qe=({isOpen:r,onClose:c,taxConfiguration:d,taxInput:m,setTaxInput:l,handleSave:x,taxHistory:g})=>r?e.jsx(Y,{onClick:c,children:e.jsxs(X,{onClick:p=>p.stopPropagation(),children:[e.jsxs("div",{className:"flex items-center justify-between mb-6",children:[e.jsxs("div",{children:[e.jsx("h3",{className:"text-lg font-semibold text-gray-900",children:"Tax Percentage"}),e.jsx("p",{className:"mt-1 text-sm text-gray-500",children:"Updating this percentage changes the sales tax used on the cashier side."})]}),e.jsx(Q,{onClick:c,children:e.jsx(V,{size:20})})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-[20rem_minmax(0,1fr)] gap-6 flex-1 overflow-hidden",children:[e.jsxs("div",{className:"space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4",children:[e.jsxs("div",{className:"rounded-lg border border-emerald-200 bg-emerald-50 p-4",children:[e.jsx("div",{className:"text-xs uppercase tracking-wider text-emerald-700",children:"Current Tax"}),e.jsxs("div",{className:"mt-2 text-3xl font-bold text-gray-900",children:[d.percentage,"%"]}),e.jsxs("div",{className:"mt-2 text-xs text-gray-600",children:["Updated ",new Date(d.updated_at).toLocaleString()]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"New Tax Percentage"}),e.jsx(D,{type:"number",min:"0",step:"0.01",value:m,onChange:p=>l(p.target.value),placeholder:"Enter tax percentage"})]}),e.jsxs("div",{className:"flex gap-3 pt-2",children:[e.jsx(k,{variant:"secondary",className:"flex-1",onClick:c,children:"Cancel"}),e.jsx(k,{variant:"success",className:"flex-1",onClick:x,children:"Save Tax"})]})]}),e.jsxs("div",{className:"overflow-y-auto rounded-lg border border-gray-200",children:[e.jsx("div",{className:"border-b border-gray-200 p-4",children:e.jsx("h4",{className:"font-medium text-gray-900",children:"Tax Change History"})}),e.jsx("div",{className:"p-4 space-y-3",children:g.map(p=>e.jsxs("div",{className:"rounded-lg border border-gray-200 p-4",children:[e.jsxs("div",{className:"flex items-start justify-between gap-3",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"text-sm font-medium text-gray-900",children:[p.previous_percentage,"% to ",p.next_percentage,"%"]}),e.jsx("div",{className:"text-xs text-gray-500 mt-1",children:new Date(p.updated_at).toLocaleString()})]}),e.jsx(W,{variant:"success",children:"Tax Update"})]}),e.jsxs("div",{className:"mt-2 text-sm text-gray-600",children:["Updated by ",p.updatedByName]})]},p.id))})]})]})]})}):null,Ze=({isOpen:r,onClose:c,reportFilterVoided:d,setReportFilterVoided:m,reportFilterDelivery:l,setReportFilterDelivery:x,reportFilterInStore:g,setReportFilterInStore:p,reportDateFrom:u,setReportDateFrom:C,reportDateTo:y,setReportDateTo:F,reportTotals:b,filteredReportData:N,onExport:z})=>r?e.jsx(Y,{onClick:c,children:e.jsxs(X,{maxWidth:"64rem",onClick:i=>i.stopPropagation(),children:[e.jsxs("div",{className:"flex items-center justify-between mb-6",children:[e.jsx("h3",{className:"text-lg font-semibold text-gray-900",children:"Export Transactions Report"}),e.jsx(Q,{onClick:c,children:e.jsx(V,{size:20})})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-hidden",children:[e.jsxs("div",{className:"space-y-5 overflow-y-auto pb-4",children:[e.jsx("h4",{className:"font-medium text-gray-900 mb-2",children:"Filter Options"}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"Void Status"}),e.jsx("div",{className:"space-y-1",children:["all","active","voided"].map(i=>e.jsxs("label",{className:"flex items-center gap-2 text-sm text-gray-700",children:[e.jsx("input",{type:"radio",value:i,checked:d===i,onChange:w=>m(w.target.value)}),i.charAt(0).toUpperCase()+i.slice(1)]},i))})]}),e.jsxs("div",{className:"border-t border-gray-200 pt-4",children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"Order Type"}),e.jsxs("div",{className:"space-y-1",children:[e.jsxs("label",{className:"flex items-center gap-2 text-sm text-gray-700",children:[e.jsx("input",{type:"checkbox",checked:l,onChange:i=>x(i.target.checked)}),"Delivery Orders"]}),e.jsxs("label",{className:"flex items-center gap-2 text-sm text-gray-700",children:[e.jsx("input",{type:"checkbox",checked:g,onChange:i=>p(i.target.checked)}),"In-Store Orders"]})]})]}),e.jsxs("div",{className:"border-t border-gray-200 pt-4",children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"Date Range"}),e.jsxs("div",{className:"space-y-3",children:[e.jsx(D,{type:"date",value:u,onChange:i=>C(i.target.value)}),e.jsx(D,{type:"date",value:y,onChange:i=>F(i.target.value)})]})]})]}),e.jsxs("div",{className:"flex flex-col overflow-hidden",children:[e.jsx("h4",{className:"font-medium text-gray-900 mb-3",children:"Preview & Export"}),e.jsxs("div",{className:"bg-gray-50 rounded-lg p-4 flex-1 overflow-y-auto",children:[e.jsxs("div",{className:"grid grid-cols-3 gap-2 mb-4",children:[e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-center",children:[e.jsx("div",{className:"text-[10px] text-gray-500 uppercase",children:"Total"}),e.jsx("div",{className:"text-lg font-bold",children:b.count})]}),e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-center",children:[e.jsx("div",{className:"text-[10px] text-gray-500 uppercase",children:"Active"}),e.jsx("div",{className:"text-lg font-bold",children:b.nonVoided})]}),e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-center",children:[e.jsx("div",{className:"text-[10px] text-gray-500 uppercase",children:"Amount"}),e.jsx("div",{className:"text-lg font-bold",children:(b.total/100).toFixed(0)})]})]}),e.jsx("div",{className:"space-y-2",children:N.slice(0,5).map(i=>e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-xs flex justify-between",children:[e.jsxs("div",{children:[e.jsx("span",{className:"font-mono font-semibold",children:i.id}),e.jsx("span",{className:"ml-2 text-gray-500",children:i.type})]}),e.jsx("span",{className:"font-semibold",children:(i.total/100).toFixed(2)})]},i.id))})]}),e.jsx("div",{className:"pt-4",children:e.jsxs(k,{variant:"primary",className:"w-full",onClick:()=>z("daily"),children:[e.jsx(ye,{size:16})," Export PDF"]})})]})]})]})}):null,ls=()=>{var H;const{user:r}=Ne(),c=we(),{orders:d}=P(s=>s.pos),{data:m}=De({pageNumber:1,pageSize:200}),l=(m==null?void 0:m.data)||[],{information:x}=P(s=>s.users),{taxConfiguration:g,taxHistory:p}=P(s=>s.finance),[u,C]=h.useState(""),[y,F]=h.useState("all"),[b,N]=h.useState(!1),[z,i]=h.useState(!1),[w,A]=h.useState(String(g.percentage)),[_,q]=h.useState("all"),[R,Z]=h.useState(!0),[I,J]=h.useState(!0),[$,K]=h.useState(""),[T,ee]=h.useState(""),f=h.useMemo(()=>d.map(s=>({id:s.order_id||"",type:s.order_type,date_time:s.date_time,cashier_id:s.cashier_id,total:s.total_amount,is_void:s.is_void,items:s.order_items,delivery_information:s.delivery_information})).sort((s,a)=>new Date(a.date_time).getTime()-new Date(s.date_time).getTime()),[d]),[E,se]=h.useState(((H=f[0])==null?void 0:H.id)||null),te=f.find(s=>s.id===E)??null,re=h.useMemo(()=>f.filter(s=>{const a=x.find(me=>me.staff_id===s.cashier_id),o=(s.id??"").toLowerCase().includes(u.toLowerCase())||s.cashier_id.toLowerCase().includes(u.toLowerCase())||`${(a==null?void 0:a.firstname)??""} ${(a==null?void 0:a.lastname)??""}`.toLowerCase().includes(u.toLowerCase()),v=y==="all"||s.type===y;return o&&v}),[y,u,x,f]),M=f.filter(s=>!s.is_void),ae=M.reduce((s,a)=>s+a.total,0),ie=M.length,le=M.filter(s=>s.type==="delivery").length,oe=()=>{let s=f;_==="voided"?s=s.filter(o=>o.is_void):_==="active"&&(s=s.filter(o=>!o.is_void));const a=[];if(R&&a.push("delivery"),I&&a.push("instore"),s=s.filter(o=>a.includes(o.type)),$){const o=new Date($).getTime();s=s.filter(v=>new Date(v.date_time).getTime()>=o)}if(T){const o=new Date(T);o.setHours(23,59,59,999),s=s.filter(v=>new Date(v.date_time).getTime()<=o.getTime())}return s},j=h.useMemo(()=>oe(),[f,_,R,I,$,T]),L=h.useMemo(()=>{const s=j.reduce((o,v)=>o+v.total,0),a=j.filter(o=>!o.is_void).length;return{total:s,count:j.length,nonVoided:a}},[j]),de=h.useMemo(()=>p.map(s=>{const a=x.find(o=>o.staff_id===s.updated_by);return{...s,updatedByName:a?`${a.firstname} ${a.lastname}`:s.updated_by}}).sort((s,a)=>new Date(a.updated_at).getTime()-new Date(s.updated_at).getTime()),[x,p]),ne=()=>{const s=Number(w);if(!Number.isFinite(s)||s<0){S.error("Enter a valid tax percentage.");return}if(s===g.percentage){i(!1);return}const a=new Date().toISOString(),o={id:`TAXH-${Date.now().toString().slice(-6)}`,previous_percentage:g.percentage,next_percentage:s,updated_at:a,updated_by:(r==null?void 0:r.staff_id)??"STF-ADMIN-001"};c(Te([o,...p])),c(Se({tax_configuration_id:g.tax_configuration_id,percentage:s,updated_at:a,updated_by:(r==null?void 0:r.staff_id)??"STF-ADMIN-001"})),i(!1),S.success(`Tax percentage updated to ${s}%.`)},ce=async s=>{try{await ke.exportTransactionsToPDF(j,s,L),S.success(`${s} report exported successfully`)}catch{S.error("Failed to generate report")}};return e.jsxs(_e,{children:[e.jsxs($e,{columns:{default:1,md:3},gap:"1rem",children:[e.jsxs(O,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"label",children:"orders total"}),e.jsxs("p",{className:"value",children:["₱ ",(ae/100).toFixed(2)]})]}),e.jsx("div",{className:"icon-wrapper bg-green-50",children:e.jsx(je,{size:20,className:"text-green-600"})})]}),e.jsxs(O,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"label",children:"non-void orders"}),e.jsx("p",{className:"value",children:ie})]}),e.jsx("div",{className:"icon-wrapper bg-blue-50",children:e.jsx(U,{size:20,className:"text-blue-600"})})]}),e.jsxs(O,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"label",children:"delivery orders"}),e.jsx("p",{className:"value",children:le})]}),e.jsx("div",{className:"icon-wrapper bg-indigo-50",children:e.jsx(B,{size:20,className:"text-indigo-600"})})]})]}),e.jsx(He,{searchQuery:u,setSearchQuery:C,filterType:y,setFilterType:F,onOpenTaxModal:()=>{A(String(g.percentage)),i(!0)}}),e.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_28rem] gap-6",children:[e.jsx(Be,{transactions:re,selectedId:E,onSelect:se,staffInformation:x}),e.jsx(Ie,{children:e.jsx(Xe,{transaction:te,products:l})})]}),e.jsxs(Le,{onClick:()=>N(!0),children:[e.jsx(be,{size:20}),e.jsx("span",{children:"Create Report"})]}),e.jsx(qe,{isOpen:z,onClose:()=>i(!1),taxConfiguration:g,taxInput:w,setTaxInput:A,handleSave:ne,taxHistory:de}),e.jsx(Ze,{isOpen:b,onClose:()=>N(!1),reportFilterVoided:_,setReportFilterVoided:q,reportFilterDelivery:R,setReportFilterDelivery:Z,reportFilterInStore:I,setReportFilterInStore:J,reportDateFrom:$,setReportDateFrom:K,reportDateTo:T,setReportDateTo:ee,reportTotals:L,filteredReportData:j,onExport:ce})]})};export{ls as default};
