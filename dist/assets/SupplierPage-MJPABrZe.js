import{j as e,a5 as f,ae as j,af as S,ag as $,a2 as _,P as z,T as g,a as x,s as n,W as P}from"./vendor-framework-JnprWJmo.js";import{a as C,t}from"./index-CW7oDhlW.js";import{u as L}from"./inventoryApi-WjKn0sSI.js";import"./vendor-utils-CWWlVvOE.js";import"./vendor-Be75pfRI.js";import"./vendor-supabase--gcI5xhJ.js";import"./vendor-viz-D-y5ilij.js";function D({suppliers:r,selectedSupplierId:s,onSelectSupplier:o,searchQuery:c,onSearchChange:p,getLeadTime:a}){return e.jsxs("div",{className:"flex h-full flex-col gap-6",children:[e.jsxs("div",{className:"group relative",children:[e.jsx(f,{className:"absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors",size:18}),e.jsx("input",{type:"text",placeholder:"Search partners...",value:c,onChange:i=>p(i.target.value),className:"w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:border-blue-400 focus:ring-4 focus:ring-blue-400/5 placeholder:text-slate-300"})]}),e.jsx("div",{className:"flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar",children:r.map(i=>{const d=s===i.supplier_id,m=i.status==="active";return e.jsxs("button",{onClick:()=>o(i.supplier_id),className:`w-full rounded-[2rem] border p-5 text-left transition-all ${d?"border-blue-400 bg-blue-50/50 shadow-lg shadow-blue-900/5 ring-4 ring-blue-400/5":"border-slate-100 bg-white hover:border-slate-300 hover:bg-slate-50/50"}`,children:[e.jsxs("div",{className:"flex items-start justify-between mb-4",children:[e.jsxs("div",{className:"flex-1 overflow-hidden",children:[e.jsx("div",{className:`text-sm font-black truncate transition-colors ${d?"text-blue-900":"text-slate-900"}`,children:i.supplier_name}),e.jsxs("div",{className:"mt-0.5 text-[10px] font-black uppercase tracking-tighter text-slate-400",children:["ID-",i.supplier_id]})]}),e.jsx("div",{className:`h-2 w-2 rounded-full ${m?"bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]":"bg-slate-300"}`})]}),e.jsx("div",{className:"flex items-center gap-4 border-t border-slate-100/50 pt-4",children:e.jsxs("div",{className:"flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1",children:[e.jsx(j,{size:12,className:"text-slate-400"}),e.jsxs("span",{className:"text-[10px] font-black text-slate-700",children:[a(i.supplier_id),"D LEAD"]})]})})]},i.supplier_id)})})]})}function O({supplier:r,performance:s,linkedProductsCount:o}){return r?e.jsxs("div",{className:"space-y-8",children:[e.jsxs("div",{className:"group relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-sm transition-all hover:border-blue-400",children:[e.jsxs("div",{className:"relative z-10 flex items-start justify-between",children:[e.jsxs("div",{className:"space-y-4",children:[e.jsx("div",{className:"flex items-center gap-3",children:e.jsxs("span",{className:`rounded-full px-4 py-1 text-[10px] font-black uppercase tracking-[0.2em] shadow-sm ${r.status==="active"?"bg-emerald-50 text-emerald-600 border border-emerald-100":"bg-slate-100 text-slate-400"}`,children:[r.status," Partner"]})}),e.jsx("h2",{className:"text-4xl font-black text-slate-900 tracking-tighter leading-none",children:r.supplier_name}),e.jsxs("div",{className:"flex items-center gap-2 font-mono text-xs font-black text-slate-400 uppercase tracking-widest",children:["UID-",r.supplier_id]})]}),e.jsx("button",{className:"flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-100 text-slate-300 transition-colors hover:bg-blue-50 hover:text-blue-600",children:e.jsx(S,{size:24})})]}),e.jsxs("div",{className:"relative z-10 mt-10 grid grid-cols-2 md:grid-cols-4 gap-8",children:[e.jsxs("div",{className:"space-y-1.5 border-l-2 border-slate-100 pl-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400",children:[e.jsx($,{size:12}),"Contact Email"]}),e.jsx("div",{className:"text-sm font-bold text-slate-900 break-all",children:r.email})]}),e.jsxs("div",{className:"space-y-1.5 border-l-2 border-slate-100 pl-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400",children:[e.jsx(_,{size:12}),"Support Line"]}),e.jsx("div",{className:"text-sm font-bold text-slate-900",children:r.phone_number})]}),e.jsxs("div",{className:"space-y-1.5 border-l-2 border-slate-100 pl-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400",children:[e.jsx(z,{size:12}),"Specialization"]}),e.jsx("div",{className:"text-sm font-bold text-slate-900",children:r.categories})]}),e.jsxs("div",{className:"space-y-1.5 border-l-2 border-slate-100 pl-4",children:[e.jsxs("div",{className:"flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400",children:[e.jsx(g,{size:12}),"Linked Assets"]}),e.jsxs("div",{className:"text-sm font-bold text-slate-900",children:[o," SKUs"]})]})]}),e.jsx("div",{className:"absolute -right-20 -top-20 h-64 w-64 rounded-full bg-slate-50 opacity-20"})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-6",children:[e.jsxs("div",{className:"group rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-blue-400",children:[e.jsxs("div",{className:"flex items-start justify-between mb-2",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1",children:"Response Latency"}),e.jsxs("h4",{className:"text-3xl font-black text-slate-900",children:[(s==null?void 0:s.lead_time)??0," ",e.jsx("span",{className:"text-sm text-slate-400",children:"Days"})]})]}),e.jsx("div",{className:"flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white",children:e.jsx(j,{size:24})})]}),e.jsx("div",{className:"mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-50",children:e.jsx("div",{className:"h-full bg-blue-500 transition-all duration-1000",style:{width:`${Math.min(100,((s==null?void 0:s.lead_time)||0)*10)}%`}})})]}),e.jsxs("div",{className:"group rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm transition-all hover:border-emerald-400",children:[e.jsxs("div",{className:"flex items-start justify-between mb-2",children:[e.jsxs("div",{children:[e.jsx("p",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1",children:"Consistency Score"}),e.jsxs("h4",{className:"text-3xl font-black text-slate-900",children:[(s==null?void 0:s.on_time_delivery)??0,"%"]})]}),e.jsx("div",{className:"flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white",children:e.jsx(g,{size:24})})]}),e.jsx("div",{className:"mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-50",children:e.jsx("div",{className:"h-full bg-emerald-500 transition-all duration-1000",style:{width:`${(s==null?void 0:s.on_time_delivery)??0}%`}})})]})]})]}):null}function M({orders:r}){return e.jsxs("div",{className:"overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-400",children:[e.jsxs("div",{className:"border-b border-slate-100 p-8 flex items-center justify-between bg-slate-50/30",children:[e.jsxs("div",{children:[e.jsx("h3",{className:"text-xl font-black text-slate-900 uppercase tracking-tight",children:"Voucher History"}),e.jsx("p",{className:"text-sm font-medium text-slate-500",children:"Scheduled procurement and delivery pipeline."})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[10px] font-black text-blue-600",children:r.length}),e.jsx("span",{className:"text-[10px] font-black uppercase tracking-widest text-slate-400",children:"Records"})]})]}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"w-full",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"border-b border-slate-100 bg-slate-50/50 text-left",children:[e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"PO Voucher"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Target"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Volume"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Deadline"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Valuation"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Pipeline"})]})}),e.jsx("tbody",{className:"divide-y divide-slate-100",children:r.map(s=>{const o=s.status==="delivered";return e.jsxs("tr",{className:"group hover:bg-slate-50/50 transition-colors",children:[e.jsx("td",{className:"px-8 py-5",children:e.jsx("span",{className:"font-mono text-xs font-black text-slate-900 group-hover:text-blue-600 transition-colors",children:s.po_id})}),e.jsxs("td",{className:"px-8 py-5 text-sm font-bold text-slate-500",children:["PROD-",s.product_id]}),e.jsxs("td",{className:"px-8 py-5 font-black text-slate-900",children:[s.quantity," UNITS"]}),e.jsx("td",{className:"px-8 py-5 text-sm font-black text-slate-700",children:new Date(s.date_to_deliver).toLocaleDateString()}),e.jsx("td",{className:"px-8 py-5 text-sm font-black text-slate-900",children:(s.amount/100).toFixed(2)}),e.jsx("td",{className:"px-8 py-5",children:e.jsx("span",{className:`inline-flex rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest ${o?"bg-emerald-50 text-emerald-600 border border-emerald-100":"bg-blue-50 text-blue-600 border border-blue-100 animate-pulse"}`,children:s.status})})]},s.po_id)})})]})})]})}function I(){var h;const{suppliers:r,purchaseOrders:s,performance:o}=C(l=>l.suppliers),{data:c}=L({pageNumber:1,pageSize:200}),p=(c==null?void 0:c.data)||[],[a,i]=x.useState(((h=r[0])==null?void 0:h.supplier_id)??null),[d,m]=x.useState(""),u=x.useMemo(()=>r.filter(l=>l.supplier_name.toLowerCase().includes(d.toLowerCase())||String(l.supplier_id).includes(d)),[d,r]),v=x.useMemo(()=>r.find(l=>l.supplier_id===a)??null,[a,r]),w=x.useMemo(()=>o.find(l=>l.supplier_id===a)??null,[a,o]),y=x.useMemo(()=>p.filter(l=>l.supplier_id===a).length,[a,p]),N=x.useMemo(()=>s.filter(l=>l.supplier_id===a),[a,s]);return{suppliers:u,selectedSupplier:v,selectedPerformance:w,linkedProductsCount:y,purchaseOrders:N,selectedSupplierId:a,setSelectedSupplierId:i,searchQuery:d,setSearchQuery:m,getLeadTime:l=>{var b;return((b=o.find(k=>k.supplier_id===l))==null?void 0:b.lead_time)??0}}}const R=n.div`
  display: flex;
  height: 100%;
  flex-direction: column;
  background-color: ${t.colors.gray[50]};
`,T=n.div`
  border-bottom: 1px solid ${t.colors.gray[200]};
  background-color: ${t.colors.glassBackground};
  padding: 2rem;
  box-shadow: ${t.shadows.sm};
  backdrop-filter: blur(12px);
`,A=n.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  
  @media (min-width: 1024px) {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
  }
`,E=n.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  
  .badge {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    
    .dot {
      height: 0.5rem;
      width: 0.5rem;
      border-radius: ${t.borderRadius.full};
      background-color: ${t.colors.blue[600]};
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    .text {
      font-size: 0.625rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3em;
      color: ${t.colors.blue[600]};
    }
  }
  
  h1 {
    font-size: 1.875rem;
    font-weight: 900;
    color: ${t.colors.gray[900]};
    letter-spacing: -0.025em;
  }
  
  p {
    max-width: 36rem;
    font-size: 0.875rem;
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[500]};
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: .5; }
  }
`,Q=n.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  overflow: hidden;
  border-radius: 1rem;
  background-color: ${t.colors.gray[900]};
  padding: 1rem 2rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: ${t.colors.white};
  box-shadow: 0 10px 15px -3px ${t.colors.black}1a;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${t.colors.black};
  }
  
  &:active {
    transform: scale(0.95);
  }
  
  .line {
    position: absolute;
    bottom: -0.25rem;
    left: 0;
    right: 0;
    height: 0.25rem;
    width: 0;
    background-color: ${t.colors.white}33;
    transition: width 0.3s ease;
  }
  
  &:hover .line {
    width: 100%;
  }
`,V=n.div`
  display: grid;
  flex: 1;
  overflow: hidden;
  
  @media (min-width: 1024px) {
    grid-template-columns: 22rem minmax(0, 1fr);
  }
  
  @media (min-width: 1280px) {
    grid-template-columns: 24rem minmax(0, 1fr);
  }
`,U=n.aside`
  border-right: 1px solid ${t.colors.gray[200]};
  background-color: ${t.colors.white};
  padding: 1.5rem;
  
  @media (min-width: 768px) {
    padding: 2rem;
  }
`,G=n.main`
  overflow-y: auto;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  
  @media (min-width: 768px) {
    padding: 2.5rem;
  }
  
  /* Custom scrollbar */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: ${t.colors.gray[200]};
    border-radius: ${t.borderRadius.full};
  }
`,H=n.div`
  display: flex;
  height: 60vh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  text-align: center;
  
  .icon-wrapper {
    position: relative;
    margin-bottom: 2rem;
    
    .pulse-bg {
      position: absolute;
      inset: 0;
      transform: scale(1.5);
      background-color: ${t.colors.blue[100]};
      border-radius: ${t.borderRadius.full};
      filter: blur(24px);
      opacity: 0.2;
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    .icon-box {
      position: relative;
      display: flex;
      height: 6rem;
      width: 6rem;
      align-items: center;
      justify-content: center;
      border-radius: 2.5rem;
      background-color: ${t.colors.white};
      border: 1px solid ${t.colors.gray[100]};
      box-shadow: 0 20px 25px -5px ${t.colors.black}0d;
      color: ${t.colors.gray[300]};
    }
  }
  
  h3 {
    font-size: 1.25rem;
    font-weight: 900;
    color: ${t.colors.gray[900]};
  }
  
  p {
    margin-top: 0.5rem;
    max-width: 24rem;
    font-size: 0.875rem;
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[500]};
  }
`;function Y(){const{suppliers:r,selectedSupplier:s,selectedPerformance:o,linkedProductsCount:c,purchaseOrders:p,selectedSupplierId:a,setSelectedSupplierId:i,searchQuery:d,setSearchQuery:m,getLeadTime:u}=I();return e.jsxs(R,{children:[e.jsx(T,{children:e.jsxs(A,{children:[e.jsxs(E,{children:[e.jsxs("div",{className:"badge",children:[e.jsx("div",{className:"dot"}),e.jsx("span",{className:"text",children:"Procurement Control"})]}),e.jsx("h1",{children:"Supply Chain Governance"}),e.jsx("p",{children:"Coordinate with global vendors, monitor transit times, and manage purchase volumes."})]}),e.jsxs(Q,{children:[e.jsx(P,{size:18}),"Onboard New Partner",e.jsx("div",{className:"line"})]})]})}),e.jsxs(V,{children:[e.jsx(U,{children:e.jsx(D,{suppliers:r,selectedSupplierId:a,onSelectSupplier:i,searchQuery:d,onSearchChange:m,getLeadTime:u})}),e.jsx(G,{children:s?e.jsxs(e.Fragment,{children:[e.jsx(O,{supplier:s,performance:o,linkedProductsCount:c}),e.jsx(M,{orders:p})]}):e.jsxs(H,{children:[e.jsxs("div",{className:"icon-wrapper",children:[e.jsx("div",{className:"pulse-bg"}),e.jsx("div",{className:"icon-box",children:e.jsx(f,{size:40})})]}),e.jsx("h3",{children:"Partner Vault"}),e.jsx("p",{children:"Select a strategic partner from the directory to review performance metrics and voucher history."})]})})]})]})}export{Y as default};
