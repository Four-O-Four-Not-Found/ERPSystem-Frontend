import{s as c,j as e,a3 as me,ab as xe,am as he,W as H,V as pe,a1 as ge,$ as ue,an as fe,h as V,X as B,q as ve,a as h,D as ye,ao as je}from"./vendor-framework-BXV7XU8S.js";import{t,C as U,I as D,B as C,m as O,n as G,f as be,u as Ne,a as T,P as we,G as _e,S as W,o as $e,p as Te}from"./index-C7HdfwHv.js";import{ar as S}from"./vendor-rkGbhId9.js";import{e as Se}from"./exportService-CTZFGWN7.js";import"./vendor-utils-BRTvSGIM.js";import"./vendor-viz-D0F2Tbh2.js";const De=c(U)`
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
`,Ce=c.div`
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
`,ke=c.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`,Fe=c.button`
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
`,ze=c.div`
  @media (min-width: 1024px) {
    position: sticky;
    top: 1.5rem;
  }
`,Re=c(U)`
  padding: 1.5rem;
`,Ie=c.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  
  h3 {
    font-weight: ${t.typography.fontWeight.semibold};
    color: ${t.colors.gray[900]};
  }
`,Me=c.div`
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
`,Pe=c.div`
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
`,We=c.div`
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
`,Oe=c.div`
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
`,Ae=c.button`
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
`,Q=c.div`
  position: fixed;
  inset: 0;
  background-color: ${t.colors.overlay};
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 1rem;
`,X=c.div`
  background-color: ${t.colors.white};
  border-radius: ${t.borderRadius.lg};
  padding: 1.5rem;
  max-width: ${r=>r.maxWidth||"56rem"};
  width: 100%;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: ${t.shadows.xl};
`,Ee=({searchQuery:r,setSearchQuery:m,filterType:d,setFilterType:p,onOpenTaxModal:a})=>e.jsxs(De,{children:[e.jsxs(Ce,{children:[e.jsx(me,{size:18}),e.jsx(D,{type:"text",placeholder:"Search by order id or cashier_id...",value:r,onChange:n=>m(n.target.value)})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(xe,{size:18,className:"text-gray-500"}),e.jsxs("select",{value:d,onChange:n=>p(n.target.value),className:"px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm",children:[e.jsx("option",{value:"all",children:"All Orders"}),e.jsx("option",{value:"instore",children:"In-Store Orders"}),e.jsx("option",{value:"delivery",children:"Delivery Orders"})]}),e.jsxs(C,{variant:"outline",onClick:a,children:[e.jsx(he,{size:16})," Tax Percentage"]})]})]}),Le=({transactions:r,selectedId:m,onSelect:d,staffInformation:p})=>e.jsx(ke,{children:r.map(a=>{const n=p.find(g=>g.staff_id===a.cashier_id);return e.jsx(Fe,{selected:m===a.id,onClick:()=>d(a.id),children:e.jsxs("div",{className:"flex items-start justify-between mb-3",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("span",{className:"font-mono font-semibold text-gray-900",children:a.id}),e.jsxs(O,{variant:a.type==="delivery"?"info":"success",children:[a.type==="delivery"?e.jsx(H,{size:12}):e.jsx(pe,{size:12}),a.type]}),e.jsx(O,{variant:a.is_void?"danger":"success",children:a.is_void?"void":"active"})]}),e.jsxs("div",{className:"flex items-center gap-1 text-sm text-gray-500 mt-2",children:[e.jsx(ge,{size:12}),e.jsx("span",{children:new Date(a.date_time).toLocaleString()})]}),e.jsxs("div",{className:"flex items-center gap-1 text-sm text-gray-600 mt-1",children:[e.jsx(ue,{size:12}),e.jsx("span",{children:n?`${n.firstname} ${n.lastname}`:a.cashier_id})]})]}),e.jsxs("div",{className:"text-right",children:[e.jsx("div",{className:"text-xl font-bold text-gray-900",children:(a.total/100).toFixed(2)}),e.jsxs("div",{className:"text-xs text-gray-500 mt-1",children:[a.items.length," rows"]})]})]})},a.id)})}),He=c.div`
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
`,Ve=c.div`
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
`,Be=c.h3`
  font-size: 1.125rem;
  font-weight: ${t.typography.fontWeight.semibold};
  color: ${t.colors.gray[900]};
  margin-bottom: 0.5rem;
`,Ue=c.p`
  font-size: 0.875rem;
  color: ${t.colors.gray[500]};
  max-width: 250px;
  margin: 0 auto;
`,Ge=({icon:r=fe,title:m,description:d})=>e.jsxs(He,{children:[e.jsx(Ve,{children:e.jsx(r,{size:32})}),e.jsx(Be,{children:m}),e.jsx(Ue,{children:d})]}),Qe=({transaction:r,products:m})=>r?e.jsxs(Re,{children:[e.jsx(Ie,{children:e.jsx("h3",{children:"Transaction Details"})}),e.jsxs("div",{className:"space-y-4",children:[e.jsxs(Me,{children:[e.jsxs("div",{className:"label",children:[r.type==="delivery"?"order_delivery_id":"order_instore_id",":"]}),e.jsx("div",{className:"value mono",children:r.id}),e.jsx("div",{className:"label",children:"date_time:"}),e.jsx("div",{className:"value",children:new Date(r.date_time).toLocaleString()}),e.jsx("div",{className:"label",children:"cashier_id:"}),e.jsx("div",{className:"value",children:r.cashier_id}),e.jsx("div",{className:"label",children:"is_void:"}),e.jsx("div",{className:r.is_void?"value text-red-700":"value text-emerald-700",children:String(r.is_void)})]}),r.delivery_information&&e.jsxs(Pe,{children:[e.jsx("div",{className:"title",children:"orders_delivery_informations"}),e.jsxs("div",{className:"grid grid-cols-2 gap-2",children:[e.jsx("div",{className:"text-gray-600",children:"recipient:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.recipient}),e.jsx("div",{className:"text-gray-600",children:"phone:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.phone}),e.jsx("div",{className:"text-gray-600",children:"location:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.location}),e.jsx("div",{className:"text-gray-600",children:"distance:"}),e.jsxs("div",{className:"font-medium text-gray-900",children:[r.delivery_information.distance_km," km"]}),e.jsx("div",{className:"text-gray-600",children:"delivery_fee:"}),e.jsx("div",{className:"font-medium text-gray-900",children:(r.total/100).toFixed(2)}),e.jsx("div",{className:"text-gray-600",children:"driver:"}),e.jsx("div",{className:"font-medium text-gray-900",children:r.delivery_information.driver})]})]}),e.jsxs("div",{children:[e.jsx("h4",{className:"font-medium text-gray-900 mb-3",children:"Items"}),e.jsx("div",{className:"space-y-1",children:r.items.map(d=>{const p=m.find(a=>a.product_id===d.product_id);return e.jsxs(We,{children:[e.jsxs("div",{className:"item-info",children:[e.jsx("div",{className:"item-name",children:(p==null?void 0:p.product_name)??"Unknown product"}),e.jsxs("div",{className:"item-meta",children:["item_id ",d.item_id," • product_id ",d.product_id]})]}),e.jsx("div",{className:"item-price",children:p?(p.price/100).toFixed(2):"-"})]},`${d.item_id}-${d.product_id}`)})})]}),e.jsxs(Oe,{children:[e.jsx("span",{className:"label",children:"total"}),e.jsx("span",{className:"value",children:(r.total/100).toFixed(2)})]})]})]}):e.jsx(Ge,{icon:V,title:"No Transaction Selected",description:"Select a transaction from the list on the left to view itemized details and delivery information."}),Xe=({isOpen:r,onClose:m,taxConfiguration:d,taxInput:p,setTaxInput:a,handleSave:n,taxHistory:g})=>r?e.jsx(Q,{onClick:m,children:e.jsxs(X,{onClick:x=>x.stopPropagation(),children:[e.jsxs("div",{className:"flex items-center justify-between mb-6",children:[e.jsxs("div",{children:[e.jsx("h3",{className:"text-lg font-semibold text-gray-900",children:"Tax Percentage"}),e.jsx("p",{className:"mt-1 text-sm text-gray-500",children:"Updating this percentage changes the sales tax used on the cashier side."})]}),e.jsx(G,{onClick:m,children:e.jsx(B,{size:20})})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-[20rem_minmax(0,1fr)] gap-6 flex-1 overflow-hidden",children:[e.jsxs("div",{className:"space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4",children:[e.jsxs("div",{className:"rounded-lg border border-emerald-200 bg-emerald-50 p-4",children:[e.jsx("div",{className:"text-xs uppercase tracking-wider text-emerald-700",children:"Current Tax"}),e.jsxs("div",{className:"mt-2 text-3xl font-bold text-gray-900",children:[d.percentage,"%"]}),e.jsxs("div",{className:"mt-2 text-xs text-gray-600",children:["Updated ",new Date(d.updated_at).toLocaleString()]})]}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"New Tax Percentage"}),e.jsx(D,{type:"number",min:"0",step:"0.01",value:p,onChange:x=>a(x.target.value),placeholder:"Enter tax percentage"})]}),e.jsxs("div",{className:"flex gap-3 pt-2",children:[e.jsx(C,{variant:"secondary",className:"flex-1",onClick:m,children:"Cancel"}),e.jsx(C,{variant:"success",className:"flex-1",onClick:n,children:"Save Tax"})]})]}),e.jsxs("div",{className:"overflow-y-auto rounded-lg border border-gray-200",children:[e.jsx("div",{className:"border-b border-gray-200 p-4",children:e.jsx("h4",{className:"font-medium text-gray-900",children:"Tax Change History"})}),e.jsx("div",{className:"p-4 space-y-3",children:g.map(x=>e.jsxs("div",{className:"rounded-lg border border-gray-200 p-4",children:[e.jsxs("div",{className:"flex items-start justify-between gap-3",children:[e.jsxs("div",{children:[e.jsxs("div",{className:"text-sm font-medium text-gray-900",children:[x.previous_percentage,"% to ",x.next_percentage,"%"]}),e.jsx("div",{className:"text-xs text-gray-500 mt-1",children:new Date(x.updated_at).toLocaleString()})]}),e.jsx(O,{variant:"success",children:"Tax Update"})]}),e.jsxs("div",{className:"mt-2 text-sm text-gray-600",children:["Updated by ",x.updatedByName]})]},x.id))})]})]})]})}):null,Ye=({isOpen:r,onClose:m,reportFilterVoided:d,setReportFilterVoided:p,reportFilterDelivery:a,setReportFilterDelivery:n,reportFilterInStore:g,setReportFilterInStore:x,reportDateFrom:k,setReportDateFrom:v,reportDateTo:F,setReportDateTo:z,reportTotals:y,filteredReportData:R,onExport:j})=>r?e.jsx(Q,{onClick:m,children:e.jsxs(X,{maxWidth:"64rem",onClick:l=>l.stopPropagation(),children:[e.jsxs("div",{className:"flex items-center justify-between mb-6",children:[e.jsx("h3",{className:"text-lg font-semibold text-gray-900",children:"Export Transactions Report"}),e.jsx(G,{onClick:m,children:e.jsx(B,{size:20})})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-hidden",children:[e.jsxs("div",{className:"space-y-5 overflow-y-auto pb-4",children:[e.jsx("h4",{className:"font-medium text-gray-900 mb-2",children:"Filter Options"}),e.jsxs("div",{children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"Void Status"}),e.jsx("div",{className:"space-y-1",children:["all","active","voided"].map(l=>e.jsxs("label",{className:"flex items-center gap-2 text-sm text-gray-700",children:[e.jsx("input",{type:"radio",value:l,checked:d===l,onChange:N=>p(N.target.value)}),l.charAt(0).toUpperCase()+l.slice(1)]},l))})]}),e.jsxs("div",{className:"border-t border-gray-200 pt-4",children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"Order Type"}),e.jsxs("div",{className:"space-y-1",children:[e.jsxs("label",{className:"flex items-center gap-2 text-sm text-gray-700",children:[e.jsx("input",{type:"checkbox",checked:a,onChange:l=>n(l.target.checked)}),"Delivery Orders"]}),e.jsxs("label",{className:"flex items-center gap-2 text-sm text-gray-700",children:[e.jsx("input",{type:"checkbox",checked:g,onChange:l=>x(l.target.checked)}),"In-Store Orders"]})]})]}),e.jsxs("div",{className:"border-t border-gray-200 pt-4",children:[e.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-2",children:"Date Range"}),e.jsxs("div",{className:"space-y-3",children:[e.jsx(D,{type:"date",value:k,onChange:l=>v(l.target.value)}),e.jsx(D,{type:"date",value:F,onChange:l=>z(l.target.value)})]})]})]}),e.jsxs("div",{className:"flex flex-col overflow-hidden",children:[e.jsx("h4",{className:"font-medium text-gray-900 mb-3",children:"Preview & Export"}),e.jsxs("div",{className:"bg-gray-50 rounded-lg p-4 flex-1 overflow-y-auto",children:[e.jsxs("div",{className:"grid grid-cols-3 gap-2 mb-4",children:[e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-center",children:[e.jsx("div",{className:"text-[10px] text-gray-500 uppercase",children:"Total"}),e.jsx("div",{className:"text-lg font-bold",children:y.count})]}),e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-center",children:[e.jsx("div",{className:"text-[10px] text-gray-500 uppercase",children:"Active"}),e.jsx("div",{className:"text-lg font-bold",children:y.nonVoided})]}),e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-center",children:[e.jsx("div",{className:"text-[10px] text-gray-500 uppercase",children:"Amount"}),e.jsx("div",{className:"text-lg font-bold",children:(y.total/100).toFixed(0)})]})]}),e.jsx("div",{className:"space-y-2",children:R.slice(0,5).map(l=>e.jsxs("div",{className:"bg-white p-2 rounded border border-gray-200 text-xs flex justify-between",children:[e.jsxs("div",{children:[e.jsx("span",{className:"font-mono font-semibold",children:l.id}),e.jsx("span",{className:"ml-2 text-gray-500",children:l.type})]}),e.jsx("span",{className:"font-semibold",children:(l.total/100).toFixed(2)})]},l.id))})]}),e.jsx("div",{className:"pt-4",children:e.jsxs(C,{variant:"primary",className:"w-full",onClick:()=>j("daily"),children:[e.jsx(ve,{size:16})," Export PDF"]})})]})]})]})}):null,ts=()=>{var L;const{user:r}=be(),m=Ne(),{orders:d}=T(s=>s.pos),{products:p}=T(s=>s.inventory),{information:a}=T(s=>s.users),{taxConfiguration:n,taxHistory:g}=T(s=>s.finance),[x,k]=h.useState(""),[v,F]=h.useState("all"),[z,y]=h.useState(!1),[R,j]=h.useState(!1),[l,N]=h.useState(String(n.percentage)),[w,Y]=h.useState("all"),[I,q]=h.useState(!0),[M,J]=h.useState(!0),[_,K]=h.useState(""),[$,Z]=h.useState(""),u=h.useMemo(()=>d.map(s=>({id:s.order_id||"",type:s.order_type,date_time:s.date_time,cashier_id:s.cashier_id,total:s.total_amount,is_void:s.is_void,items:s.order_items,delivery_information:s.delivery_information})).sort((s,i)=>new Date(i.date_time).getTime()-new Date(s.date_time).getTime()),[d]),[A,ee]=h.useState(((L=u[0])==null?void 0:L.id)||null),se=u.find(s=>s.id===A)??null,te=h.useMemo(()=>u.filter(s=>{const i=a.find(ce=>ce.staff_id===s.cashier_id),o=(s.id??"").toLowerCase().includes(x.toLowerCase())||s.cashier_id.toLowerCase().includes(x.toLowerCase())||`${(i==null?void 0:i.firstname)??""} ${(i==null?void 0:i.lastname)??""}`.toLowerCase().includes(x.toLowerCase()),f=v==="all"||s.type===v;return o&&f}),[v,x,a,u]),P=u.filter(s=>!s.is_void),re=P.reduce((s,i)=>s+i.total,0),ae=P.length,ie=P.filter(s=>s.type==="delivery").length,le=()=>{let s=u;w==="voided"?s=s.filter(o=>o.is_void):w==="active"&&(s=s.filter(o=>!o.is_void));const i=[];if(I&&i.push("delivery"),M&&i.push("instore"),s=s.filter(o=>i.includes(o.type)),_){const o=new Date(_).getTime();s=s.filter(f=>new Date(f.date_time).getTime()>=o)}if($){const o=new Date($);o.setHours(23,59,59,999),s=s.filter(f=>new Date(f.date_time).getTime()<=o.getTime())}return s},b=h.useMemo(()=>le(),[u,w,I,M,_,$]),E=h.useMemo(()=>{const s=b.reduce((o,f)=>o+f.total,0),i=b.filter(o=>!o.is_void).length;return{total:s,count:b.length,nonVoided:i}},[b]),oe=h.useMemo(()=>g.map(s=>{const i=a.find(o=>o.staff_id===s.updated_by);return{...s,updatedByName:i?`${i.firstname} ${i.lastname}`:s.updated_by}}).sort((s,i)=>new Date(i.updated_at).getTime()-new Date(s.updated_at).getTime()),[a,g]),de=()=>{const s=Number(l);if(!Number.isFinite(s)||s<0){S.error("Enter a valid tax percentage.");return}if(s===n.percentage){j(!1);return}const i=new Date().toISOString(),o={id:`TAXH-${Date.now().toString().slice(-6)}`,previous_percentage:n.percentage,next_percentage:s,updated_at:i,updated_by:(r==null?void 0:r.staff_id)??"STF-ADMIN-001"};m($e([o,...g])),m(Te({tax_configuration_id:n.tax_configuration_id,percentage:s,updated_at:i,updated_by:(r==null?void 0:r.staff_id)??"STF-ADMIN-001"})),j(!1),S.success(`Tax percentage updated to ${s}%.`)},ne=async s=>{try{await Se.exportTransactionsToPDF(b,s,E),S.success(`${s} report exported successfully`)}catch{S.error("Failed to generate report")}};return e.jsxs(we,{children:[e.jsxs(_e,{columns:{default:1,md:3},gap:"1rem",children:[e.jsxs(W,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"label",children:"orders total"}),e.jsx("p",{className:"value",children:(re/100).toFixed(2)})]}),e.jsx("div",{className:"icon-wrapper bg-green-50",children:e.jsx(ye,{size:20,className:"text-green-600"})})]}),e.jsxs(W,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"label",children:"non-void orders"}),e.jsx("p",{className:"value",children:ae})]}),e.jsx("div",{className:"icon-wrapper bg-blue-50",children:e.jsx(V,{size:20,className:"text-blue-600"})})]}),e.jsxs(W,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"label",children:"delivery orders"}),e.jsx("p",{className:"value",children:ie})]}),e.jsx("div",{className:"icon-wrapper bg-indigo-50",children:e.jsx(H,{size:20,className:"text-indigo-600"})})]})]}),e.jsx(Ee,{searchQuery:x,setSearchQuery:k,filterType:v,setFilterType:F,onOpenTaxModal:()=>{N(String(n.percentage)),j(!0)}}),e.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_28rem] gap-6",children:[e.jsx(Le,{transactions:te,selectedId:A,onSelect:ee,staffInformation:a}),e.jsx(ze,{children:e.jsx(Qe,{transaction:se,products:p})})]}),e.jsxs(Ae,{onClick:()=>y(!0),children:[e.jsx(je,{size:20}),e.jsx("span",{children:"Create Report"})]}),e.jsx(Xe,{isOpen:R,onClose:()=>j(!1),taxConfiguration:n,taxInput:l,setTaxInput:N,handleSave:de,taxHistory:oe}),e.jsx(Ye,{isOpen:z,onClose:()=>y(!1),reportFilterVoided:w,setReportFilterVoided:Y,reportFilterDelivery:I,setReportFilterDelivery:q,reportFilterInStore:M,setReportFilterInStore:J,reportDateFrom:_,setReportDateFrom:K,reportDateTo:$,setReportDateTo:Z,reportTotals:E,filteredReportData:b,onExport:ne})]})};export{ts as default};
