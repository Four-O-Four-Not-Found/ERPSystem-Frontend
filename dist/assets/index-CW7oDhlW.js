const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/POSPage-Dj4prL3Z.js","assets/vendor-framework-JnprWJmo.js","assets/vendor-utils-CWWlVvOE.js","assets/vendor-Be75pfRI.js","assets/vendor-framework-BuqMdKp-.css","assets/vendor-viz-D-y5ilij.js","assets/vendor-viz-CIGW-MKW.css","assets/inventoryApi-WjKn0sSI.js","assets/vendor-supabase--gcI5xhJ.js","assets/InventoryPage-BawkN0lF.js","assets/exportService-B7mAgMsP.js","assets/SupplierPage-MJPABrZe.js","assets/FinancePage-B7x2fcfx.js","assets/UserManagementPage-DkomwyT_.js","assets/TransactionHistory-DiJ5gyxB.js","assets/LoginScreen-BVSxfliH.js","assets/ProfileScreen-DhwUp9Yt.js"])))=>i.map(i=>d[i]);
import{e as De,u as Oe,f as Fe,a as h,j as e,s as l,L as Ue,h as Be,S as He,i as Me,P as ue,U as qe,k as Ve,D as Q,l as me,m as Y,M as Ke,C as We,n as S,E as he,o as pe,B as Ge,N as U,O as ge,p as Je,T as X,q as Qe,t as fe,v as P,w as T,x as xe,y as Z,H as Ye,z as Xe,F as Ze,G as er,I as rr,J as sr,K as tr}from"./vendor-framework-JnprWJmo.js";import{d as R,e as H,g as ar,h as or}from"./vendor-utils-CWWlVvOE.js";import{at as y,au as nr,av as ir}from"./vendor-Be75pfRI.js";import{c as lr}from"./vendor-supabase--gcI5xhJ.js";import{R as ee,L as cr,C as re,X as se,Y as te,T as ae,a as dr,B as ur,b as mr}from"./vendor-viz-D-y5ilij.js";(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))o(i);new MutationObserver(i=>{for(const c of i)if(c.type==="childList")for(const u of c.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&o(u)}).observe(document,{childList:!0,subtree:!0});function a(i){const c={};return i.integrity&&(c.integrity=i.integrity),i.referrerPolicy&&(c.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?c.credentials="include":i.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function o(i){if(i.ep)return;i.ep=!0;const c=a(i);fetch(i.href,c)}})();const hr={history:[],restockRequests:[],loading:!1,error:null},be=R({name:"inventory",initialState:hr,reducers:{setHistory:(r,s)=>{r.history=s.payload},setRestockRequests:(r,s)=>{r.restockRequests=s.payload}}}),{setHistory:bs,setRestockRequests:js}=be.actions,pr=be.reducer,z="http://localhost:5257";async function I(r){if(!r.ok)throw{...await r.json().catch(()=>({message:r.statusText})),status:r.status};return r.status===204?{}:r.json()}function L(){const r={"Content-Type":"application/json"},s=localStorage.getItem("token");return s&&(r.Authorization=`Bearer ${s}`),r}const v={async get(r,s){const a=new URL(`${z}${r}`);s&&Object.keys(s).forEach(i=>a.searchParams.append(i,String(s[i])));const o=await fetch(a.toString(),{method:"GET",headers:L()});return I(o)},async post(r,s){const a=await fetch(`${z}${r}`,{method:"POST",headers:L(),body:JSON.stringify(s)});return I(a)},async put(r,s){const a=await fetch(`${z}${r}`,{method:"PUT",headers:L(),body:JSON.stringify(s)});return I(a)},async delete(r){const s=await fetch(`${z}${r}`,{method:"DELETE",headers:L()});return I(s)}},je={async getSuppliers(r){return v.get("/api/suppliers",r)},async getSupplier(r){return v.get(`/api/suppliers/${r}`)},async createSupplier(r){return v.post("/api/suppliers",r)},async updateSupplier(r,s){return v.put(`/api/suppliers/${r}`,s)},async restock(r,s){return v.post(`/api/suppliers/${r}/restock`,s)}},gr={suppliers:[],totalRecords:0,totalPages:0,currentPage:1,performance:[],purchaseOrders:[],loading:!1,error:null},V=H("suppliers/fetchSuppliers",async(r={pageNumber:1,pageSize:50})=>await je.getSuppliers(r));H("suppliers/restock",async({supplierId:r,request:s})=>await je.restock(r,s));const ye=R({name:"suppliers",initialState:gr,reducers:{setCurrentPage:(r,s)=>{r.currentPage=s.payload}},extraReducers:r=>{r.addCase(V.pending,s=>{s.loading=!0}).addCase(V.fulfilled,(s,a)=>{s.loading=!1,s.suppliers=a.payload.data,s.totalRecords=a.payload.totalRecords,s.totalPages=a.payload.totalPages,s.currentPage=a.payload.pageNumber}).addCase(V.rejected,(s,a)=>{s.loading=!1,s.error=a.error.message||"Failed to fetch suppliers"})}}),{setCurrentPage:ys}=ye.actions,fr=ye.reducer;function oe(r,s){if(typeof window>"u")return s;const a=window.localStorage.getItem(r);if(!a)return s;try{return JSON.parse(a)}catch{return s}}function ne(r,s){typeof window>"u"||window.localStorage.setItem(r,JSON.stringify(s))}const ve="erp.staffs.v2",we="erp.staff-information.v2",xr={users:oe(ve,[]),information:oe(we,[])},$e=R({name:"users",initialState:xr,reducers:{setUsers:(r,s)=>{r.users=s.payload,ne(ve,s.payload)},setInformation:(r,s)=>{r.information=s.payload,ne(we,s.payload)}}}),{setUsers:vs,setInformation:ws}=$e.actions,br=$e.reducer,Se={async getTransactionHistory(r){return v.get("/api/pos/history",r)},async createTransaction(r){return v.post("/api/pos/transaction",r)}},jr={orders:[],totalRecords:0,totalPages:0,currentPage:1,cart:[],loading:!1,error:null},K=H("pos/fetchHistory",async(r={pageNumber:1,pageSize:50})=>await Se.getTransactionHistory(r)),W=H("pos/createTransaction",async r=>await Se.createTransaction(r)),_e=R({name:"pos",initialState:jr,reducers:{addToCart:(r,s)=>{const a=r.cart.find(o=>o.product_id===s.payload.product_id);a?a.quantity+=1:r.cart.push(s.payload)},removeFromCart:(r,s)=>{r.cart=r.cart.filter(a=>a.product_id!==s.payload)},updateCartQuantity:(r,s)=>{const a=r.cart.find(o=>o.product_id===s.payload.product_id);a&&(a.quantity=Math.max(0,a.quantity+s.payload.delta),a.quantity===0&&(r.cart=r.cart.filter(o=>o.product_id!==s.payload.product_id)))},clearCart:r=>{r.cart=[]},setCurrentPage:(r,s)=>{r.currentPage=s.payload}},extraReducers:r=>{r.addCase(K.pending,s=>{s.loading=!0,s.error=null}).addCase(K.fulfilled,(s,a)=>{s.loading=!1,s.orders=a.payload.data,s.totalRecords=a.payload.totalRecords,s.totalPages=a.payload.totalPages,s.currentPage=a.payload.pageNumber}).addCase(K.rejected,(s,a)=>{s.loading=!1,s.error=a.error.message||"Failed to fetch order history"}).addCase(W.pending,s=>{s.loading=!0}).addCase(W.fulfilled,(s,a)=>{s.loading=!1,s.orders.unshift(a.payload),s.totalRecords+=1,s.cart=[]}).addCase(W.rejected,(s,a)=>{s.loading=!1,s.error=a.error.message||"Failed to process transaction"})}}),{addToCart:$s,removeFromCart:Ss,updateCartQuantity:_s,clearCart:ks,setCurrentPage:Ns}=_e.actions,yr=_e.reducer,vr={taxConfiguration:{tax_configuration_id:1,percentage:12,updated_at:new Date().toISOString(),updated_by:"System"},taxHistory:[],deliveryFees:[],expenses:[],loading:!1,error:null},ke=R({name:"finance",initialState:vr,reducers:{setTaxConfiguration:(r,s)=>{r.taxConfiguration=s.payload},setTaxHistory:(r,s)=>{r.taxHistory=s.payload},setDeliveryFees:(r,s)=>{r.deliveryFees=s.payload},setExpenses:(r,s)=>{r.expenses=s.payload}}}),{setTaxConfiguration:Cs,setTaxHistory:Rs,setDeliveryFees:Ps,setExpenses:Ts}=ke.actions,wr=ke.reducer,F=De({reducerPath:"baseApi",baseQuery:ar({baseUrl:"http://localhost:5257",prepareHeaders:r=>{const s=localStorage.getItem("token");return s&&r.set("authorization",`Bearer ${s}`),r}}),tagTypes:["Dashboard","Finance","Inventory","POS","Suppliers"],endpoints:()=>({})}),$r=or({reducer:{[F.reducerPath]:F.reducer,inventory:pr,suppliers:fr,users:br,pos:yr,finance:wr},middleware:r=>r().concat(F.middleware)}),zs=()=>Fe(),Is=Oe,Sr="https://rdrgznhuctlcrhnkfmwq.supabase.co",_r="sb_publishable_emlB3qVHx3rZGvvtBCATkg_wf-FwFd2",kr=lr(Sr,_r),Ne={admin:"/",cashier:"/pos",inventory_manager:"/inventory"},Ce={admin:["/","/transactions","/inventory","/suppliers","/finance","/users","/profile"],cashier:["/pos","/transactions","/profile"],inventory_manager:["/inventory","/suppliers","/profile"]},j="hardware-erp-auth",Re=h.createContext(void 0);function G(r){return r==="admin"||r==="cashier"||r==="inventory_manager"}function Nr({children:r}){const[s,a]=h.useState(null);h.useEffect(()=>{const m=window.localStorage.getItem(j);if(m)try{const d=JSON.parse(m);if(typeof d.staff_id=="string"&&G(d.staff_type)&&typeof d.email=="string"&&typeof d.firstname=="string"&&typeof d.lastname=="string"){a({staff_id:d.staff_id,staff_type:d.staff_type,email:d.email,firstname:d.firstname,lastname:d.lastname});return}if(G(d.role)){window.localStorage.removeItem(j);return}window.localStorage.removeItem(j)}catch{window.localStorage.removeItem(j)}},[]);const o=async({username:m,password:d})=>{const b=m.trim().toLowerCase();if(!b||!d)return{success:!1,message:"Enter your staff ID/email and password."};try{const{data:g,error:p}=await kr.rpc("authenticate_staff",{login_identifier:b,login_password:d});if(p)throw p;const f=g==null?void 0:g[0];if(!f||!G(f.staff_type))return{success:!1,message:"Incorrect staff ID/email or password."};const N={staff_id:f.staff_id,staff_type:f.staff_type,email:f.email,firstname:f.firstname??"",lastname:f.lastname??""};return a(N),window.localStorage.setItem(j,JSON.stringify(N)),{success:!0,role:N.staff_type}}catch(g){return console.error("Login connection error:",g),{success:!1,message:"Unable to connect to the login database."}}},i=()=>{a(null),window.localStorage.removeItem(j)},c=m=>{if(!s)return;const d={...s,staff_type:m};a(d),window.localStorage.setItem(j,JSON.stringify(d))},u=m=>{if(!s)return;const d={...s,firstname:m.firstname??s.firstname,lastname:m.lastname??s.lastname};a(d),window.localStorage.setItem(j,JSON.stringify(d))},n=h.useMemo(()=>({user:s,isAuthenticated:!!s,login:o,logout:i,switchRole:c,updateUserProfile:u}),[s]);return e.jsx(Re.Provider,{value:n,children:r})}function M(){const r=h.useContext(Re);if(!r)throw new Error("useAuth must be used within an AuthProvider");return r}const t={colors:{primary:"#030213",primaryForeground:"oklch(1 0 0)",secondary:"oklch(0.95 0.0058 264.53)",secondaryForeground:"#030213",background:"#ffffff",foreground:"oklch(0.145 0 0)",card:"#ffffff",cardForeground:"oklch(0.145 0 0)",popover:"oklch(1 0 0)",popoverForeground:"oklch(0.145 0 0)",muted:"#ececf0",mutedForeground:"#717182",accent:"#e9ebef",accentForeground:"#030213",destructive:"#d4183d",destructiveForeground:"#ffffff",border:"rgba(0, 0, 0, 0.1)",input:"transparent",inputBackground:"#f3f3f5",ring:"oklch(0.708 0 0)",emerald:{50:"#ecfdf5",100:"#d1fae5",200:"#a7f3d0",400:"#34d399",600:"#059669",700:"#047857"},blue:{50:"#eff6ff",100:"#dbeafe",200:"#bfdbfe",400:"#60a5fa",600:"#2563eb",700:"#1d4ed8"},red:{50:"#fef2f2",100:"#fee2e2",200:"#fecaca",500:"#ef4444",600:"#dc2626",700:"#b91c1c"},slate:{400:"#94a3b8",500:"#64748b",600:"#475569",700:"#334155",900:"#0f172a"},gray:{50:"#f9fafb",100:"#f3f4f6",200:"#e5e7eb",300:"#d1d5db",400:"#9ca3af",500:"#6b7280",600:"#4b5563",700:"#374151",800:"#1f2937",900:"#111827"},orange:{50:"#fff7ed",100:"#ffedd5",500:"#f59e0b",600:"#d97706",700:"#b45309"},purple:{50:"#f5f3ff",100:"#ede9fe",600:"#7c3aed",700:"#6d28d9"},white:"#ffffff",black:"#000000",transparent:"transparent",overlay:"rgba(0, 0, 0, 0.5)",glassBackground:"rgba(255, 255, 255, 0.95)"},borderRadius:{sm:"calc(0.625rem - 4px)",md:"calc(0.625rem - 2px)",lg:"0.625rem",xl:"calc(0.625rem + 4px)",full:"9999px"},typography:{fontFamily:'"Poppins", ui-sans-serif, system-ui, sans-serif',fontSize:"16px",fontWeight:{normal:400,medium:500,semibold:600,bold:700}},shadows:{sm:"0 1px 2px 0 rgb(0 0 0 / 0.05)",md:"0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",lg:"0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",xl:"0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"},transitions:{default:"all 0.3s ease",fast:"all 0.15s ease"}},Cr=l.div`
  display: flex;
  height: 100vh;
  background: linear-gradient(to bottom right, ${t.colors.emerald[50]}, ${t.colors.white}, ${t.colors.red[50]});
`,Rr=l.aside`
  border-right: 1px solid ${t.colors.emerald[100]};
  background-color: ${t.colors.glassBackground};
  backdrop-filter: blur(4px);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  width: ${r=>r.collapsed?"4rem":"16rem"};
`,Pr=l.div`
  height: 4rem;
  display: flex;
  items-center: center;
  justify-content: space-between;
  padding: 0 0.75rem;
  border-bottom: 1px solid ${t.colors.emerald[100]};
  
  @media (min-width: 640px) {
    padding: 0 1rem;
  }
`,Tr=l.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`,ie=l.img`
  height: 2.5rem;
  width: 2.5rem;
  border-radius: ${t.borderRadius.xl};
  border: 1px solid ${t.colors.emerald[100]};
  object-fit: cover;
`,zr=l.nav`
  flex: 1;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`,Ir=l(Ue)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-radius: ${t.borderRadius.lg};
  transition: background-color 0.2s ease;
  text-decoration: none;
  
  ${r=>r.active?`
    background-color: ${t.colors.emerald[50]};
    color: ${t.colors.emerald[700]};
  `:`
    color: ${t.colors.slate[700]};
    &:hover {
      background-color: ${t.colors.red[50]};
    }
  `}
`,Lr=l.div`
  border-top: 1px solid ${t.colors.emerald[100]};
  padding: 0.75rem;
`,Pe=l.button`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  border-radius: ${t.borderRadius.xl};
  border: 1px solid ${t.colors.emerald[100]};
  background-color: ${t.colors.white};
  padding: 0.5rem 0.75rem;
  transition: background-color 0.2s ease;
  cursor: pointer;
  
  &:hover {
    background-color: ${t.colors.emerald[50]};
  }
`,Te=l.div`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: linear-gradient(to bottom right, ${t.colors.emerald[600]}, ${t.colors.red[600]});
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${t.colors.white};
  font-size: 0.875rem;
`,Er=l.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`,Ar=l.header`
  height: 4rem;
  background-color: ${t.colors.white}e6;
  border-bottom: 1px solid ${t.colors.emerald[100]};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0.75rem;
  backdrop-filter: blur(4px);
  
  @media (min-width: 640px) {
    padding: 0 1rem;
  }
  
  @media (min-width: 1024px) {
    padding: 0 1.5rem;
  }
`,ze=l.div`
  position: absolute;
  ${r=>r.alignment==="right"?"right: 0;":"left: 0;"}
  z-index: 20;
  margin-top: 0.5rem;
  width: 13rem;
  overflow: hidden;
  border-radius: ${t.borderRadius.xl};
  border: 1px solid ${t.colors.emerald[100]};
  background-color: ${t.colors.white};
  box-shadow: ${t.shadows.lg};
`,B=l.button`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  font-weight: ${t.typography.fontWeight.medium};
  transition: background-color 0.2s ease;
  background: transparent;
  border: none;
  cursor: pointer;
  
  ${r=>r.variant==="danger"?`
    color: ${t.colors.red[700]};
    &:hover { background-color: ${t.colors.red[50]}; }
  `:`
    color: ${t.colors.slate[700]};
    &:hover { background-color: ${t.colors.emerald[50]}; }
  `}
  
  &:not(:last-child) {
    border-bottom: 1px solid ${t.colors.emerald[100]};
  }
`,Dr=[{path:"/",icon:Be,label:"Dashboard",roles:["admin"]},{path:"/pos",icon:He,label:"Sales",roles:["cashier"]},{path:"/transactions",icon:Me,label:"Transactions",roles:["admin","cashier"]},{path:"/inventory",icon:ue,label:"Inventory",roles:["admin","inventory_manager"]},{path:"/suppliers",icon:qe,label:"Suppliers",roles:["admin","inventory_manager"]},{path:"/users",icon:Ve,label:"User Management",roles:["admin"]},{path:"/finance",icon:Q,label:"Finance",roles:["admin"]}],le={"/":{title:"Dashboard Overview",subtitle:"Real-time metrics and system status"},"/pos":{title:"Point of Sale",subtitle:"Process sales and create customer orders"},"/transactions":{title:"Transaction History",subtitle:"View and manage all sales transactions"},"/inventory":{title:"Inventory Management",subtitle:"Track and manage product stock levels"},"/suppliers":{title:"Supplier Management",subtitle:"Manage suppliers and procurement"},"/users":{title:"User Management",subtitle:"Create, edit, and control staff access"},"/finance":{title:"Finance Dashboard",subtitle:"Financial overview and accounting"},"/profile":{title:"My Profile",subtitle:"View your account and staff information"}},Ie=r=>{switch(r){case"admin":return"Admin";case"cashier":return"Cashier";case"inventory_manager":return"Inventory Manager";default:return r}},Le=r=>{switch(r){case"admin":return"A";case"cashier":return"C";case"inventory_manager":return"I";default:return"U"}},Or=({collapsed:r,onToggle:s,navItems:a})=>{const[o,i]=h.useState(!1),c=me(),u=Y(),{user:n,logout:m}=M();return n?e.jsxs(Rr,{collapsed:r,children:[e.jsxs(Pr,{children:[!r&&e.jsxs(Tr,{children:[e.jsx(ie,{src:"/logo.jpg",alt:"Hardware ERP logo"}),e.jsx("div",{children:e.jsx("span",{className:"block font-semibold text-slate-900 text-sm xl:text-base",children:"FLOREMI"})})]}),r&&e.jsx(ie,{src:"/logo.jpg",alt:"Hardware ERP logo"}),e.jsx("button",{onClick:s,className:"p-2 hover:bg-emerald-50 rounded-lg text-slate-600",children:r?e.jsx(Ke,{size:20}):e.jsx(We,{size:20})})]}),e.jsx(zr,{children:a.map(d=>{const b=d.icon,g=c.pathname===d.path;return e.jsxs(Ir,{to:`/loading?to=${encodeURIComponent(d.path)}`,active:g,children:[e.jsx(b,{size:20}),!r&&e.jsx("span",{children:d.label})]},d.path)})}),n.staff_type==="cashier"&&!r&&e.jsx(Lr,{children:e.jsxs("div",{className:"relative",children:[e.jsxs(Pe,{onClick:()=>i(!o),children:[e.jsx(Te,{children:Le(n.staff_type)}),e.jsxs("div",{className:"min-w-0 flex-1 text-left",children:[e.jsx("div",{className:"text-sm font-medium text-slate-900 truncate",children:`${n.firstname} ${n.lastname}`.trim()}),e.jsx("div",{className:"text-xs text-slate-500",children:Ie(n.staff_type)})]}),e.jsx(S,{size:16,className:"text-slate-400"})]}),o&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"fixed inset-0 z-10",onClick:()=>i(!1)}),e.jsxs(ze,{children:[e.jsxs(B,{onClick:()=>{u("/loading?to=%2Fprofile"),i(!1)},children:[e.jsx(he,{size:16}),"View Profile"]}),e.jsxs(B,{variant:"danger",onClick:()=>{m(),i(!1)},children:[e.jsx(pe,{size:16}),"Sign out"]})]})]})]})})]}):null},Fr=({title:r,subtitle:s,showNotifications:a,showProfile:o})=>{const[i,c]=h.useState(!1),u=Y(),{user:n,logout:m}=M();return n?e.jsxs(Ar,{children:[e.jsxs("div",{className:"min-w-0 flex-1 pr-4",children:[e.jsx("div",{className:"truncate text-base font-semibold text-slate-900 sm:text-lg",children:r}),e.jsx("div",{className:"truncate text-xs text-slate-500",children:s})]}),e.jsxs("div",{className:"flex items-center gap-2 sm:gap-4",children:[a&&e.jsxs("button",{className:"relative p-2 hover:bg-red-50 rounded-lg text-slate-600",children:[e.jsx(Ge,{size:20}),e.jsx("span",{className:"absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"})]}),o&&e.jsxs("div",{className:"relative",children:[e.jsxs(Pe,{onClick:()=>c(!i),children:[e.jsx(Te,{children:Le(n.staff_type)}),e.jsxs("div",{className:"hidden min-w-0 text-left sm:block",children:[e.jsx("div",{className:"text-sm font-medium text-slate-900 truncate",children:`${n.firstname} ${n.lastname}`.trim()}),e.jsx("div",{className:"text-xs text-slate-500",children:Ie(n.staff_type)})]}),e.jsx(S,{size:16,className:"text-slate-400"})]}),i&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"fixed inset-0 z-10",onClick:()=>c(!1)}),e.jsxs(ze,{alignment:"right",children:[e.jsxs(B,{onClick:()=>{u("/loading?to=%2Fprofile"),c(!1)},children:[e.jsx(he,{size:16}),"View Profile"]}),e.jsxs(B,{variant:"danger",onClick:()=>{m(),c(!1)},children:[e.jsx(pe,{size:16}),"Sign out"]})]})]})]})]})]}):null},Ur=()=>{const[r,s]=h.useState(!1),a=me(),{user:o,isAuthenticated:i}=M();if(h.useEffect(()=>{const p=()=>{s(window.innerWidth<1024)};return p(),window.addEventListener("resize",p),()=>window.removeEventListener("resize",p)},[]),!i||!o)return e.jsx(U,{to:"/login",replace:!0});const c=Dr.filter(p=>p.roles.includes(o.staff_type)),n=Ce[o.staff_type].includes(a.pathname),m=le[a.pathname]??le["/"],d=!0,b=o.staff_type!=="cashier",g=o.staff_type==="cashier"&&a.pathname==="/pos";return n?e.jsxs(Cr,{children:[e.jsx(Or,{collapsed:r,onToggle:()=>s(!r),navItems:c}),e.jsxs(Er,{children:[!g&&e.jsx(Fr,{title:m.title,subtitle:m.subtitle,showNotifications:b,showProfile:d}),e.jsx("main",{className:"flex-1 overflow-auto",children:e.jsx(ge,{})})]})]}):e.jsx(U,{to:Ne[o.staff_type],replace:!0})},Br=l.div`
  padding: 1.5rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  
  @media (min-width: 640px) {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  
  @media (min-width: 1024px) {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
`,$=l.div`
  background-color: ${t.colors.card};
  border-radius: ${t.borderRadius.lg};
  border: 1px solid ${t.colors.gray[200]};
  padding: ${r=>r.padding||"1.25rem"};
  box-shadow: ${t.shadows.sm};
  transition: ${t.transitions.default};
`,Ls=l($)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  
  .label {
    font-size: 0.875rem;
    color: ${t.colors.gray[600]};
  }
  
  .value {
    font-size: 1.5rem;
    font-weight: ${t.typography.fontWeight.semibold};
    color: ${t.colors.gray[900]};
    margin-top: 0.5rem;
  }
  
  .icon-wrapper {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: ${t.borderRadius.lg};
    display: flex;
    align-items: center;
    justify-content: center;
  }
`,Es=l.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: ${t.typography.fontWeight.medium};
  border-radius: ${t.borderRadius.sm};
  
  ${r=>{switch(r.variant){case"success":return`
          background-color: ${t.colors.emerald[50]};
          color: ${t.colors.emerald[700]};
        `;case"info":return`
          background-color: ${t.colors.blue[50]};
          color: ${t.colors.blue[700]};
        `;case"danger":return`
          background-color: ${t.colors.red[50]};
          color: ${t.colors.red[700]};
        `;case"warning":return`
          background-color: #fffbeb;
          color: #b45309;
        `;default:return`
          background-color: ${t.colors.gray[100]};
          color: ${t.colors.gray[700]};
        `}}}
`,E=l.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: ${t.typography.fontWeight.medium};
  border-radius: ${t.borderRadius.lg};
  transition: ${t.transitions.fast};
  cursor: pointer;
  border: 1px solid transparent;

  ${r=>{switch(r.variant){case"primary":return`
          background-color: ${t.colors.blue[600]};
          color: white;
          &:hover { background-color: ${t.colors.blue[700]}; }
        `;case"secondary":return`
          background-color: ${t.colors.gray[100]};
          color: ${t.colors.gray[700]};
          &:hover { background-color: ${t.colors.gray[200]}; }
        `;case"outline":return`
          background-color: transparent;
          border-color: ${t.colors.gray[200]};
          color: ${t.colors.gray[700]};
          &:hover { background-color: ${t.colors.gray[50]}; border-color: ${t.colors.gray[300]}; }
        `;case"success":return`
          background-color: ${t.colors.emerald[600]};
          color: white;
          &:hover { background-color: ${t.colors.emerald[700]}; }
        `;case"danger":return`
          background-color: ${t.colors.red[600]};
          color: white;
          &:hover { background-color: ${t.colors.red[700]}; }
        `;default:return`
          background-color: ${t.colors.blue[600]};
          color: white;
          &:hover { background-color: ${t.colors.blue[700]}; }
        `}}}
`,As=l.input`
  width: 100%;
  padding: 0.5rem 1rem;
  border: 1px solid ${t.colors.gray[300]};
  border-radius: ${t.borderRadius.lg};
  font-size: 0.875rem;
  transition: ${t.transitions.fast};
  
  &:focus {
    outline: none;
    border-color: ${t.colors.blue[600]};
    box-shadow: 0 0 0 2px ${t.colors.blue[50]};
  }
`,A=l.button`
  padding: 0.5rem;
  border-radius: ${t.borderRadius.lg};
  color: ${t.colors.gray[600]};
  transition: ${t.transitions.fast};
  cursor: pointer;
  
  &:hover {
    background-color: ${t.colors.gray[100]};
    color: ${t.colors.gray[900]};
  }
`,k=l.div`
  display: grid;
  grid-template-columns: repeat(${r=>{var s;return((s=r.columns)==null?void 0:s.default)||1}}, minmax(0, 1fr));
  gap: ${r=>r.gap||"1rem"};
  
  @media (min-width: 768px) {
    grid-template-columns: repeat(${r=>{var s,a;return((s=r.columns)==null?void 0:s.md)||((a=r.columns)==null?void 0:a.default)||1}}, minmax(0, 1fr));
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(${r=>{var s,a,o;return((s=r.columns)==null?void 0:s.lg)||((a=r.columns)==null?void 0:a.md)||((o=r.columns)==null?void 0:o.default)||1}}, minmax(0, 1fr));
  }
`;l.div`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1.5rem;
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;const ce=l($)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
`,de=l.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${t.borderRadius.lg};
  background-color: ${t.colors.blue[50]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${t.colors.blue[600]};
`,J=l($)`
  h3 {
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[900]};
    margin-bottom: 1rem;
  }
`,D=l($)`
  padding: 0;
  overflow: hidden;
`,w=l.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem;
  border-bottom: 1px solid ${t.colors.gray[200]};
`,O=l.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${t.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  
  ${r=>{switch(r.color){case"blue":return`background-color: ${t.colors.blue[50]}; color: ${t.colors.blue[600]};`;case"purple":return`background-color: ${t.colors.purple[50]}; color: ${t.colors.purple[600]};`;case"green":return`background-color: ${t.colors.emerald[50]}; color: ${t.colors.emerald[600]};`;case"orange":return`background-color: ${t.colors.orange[50]}; color: ${t.colors.orange[600]};`}}}
`,_=l.table`
  width: 100%;
  border-collapse: collapse;
  
  thead {
    background-color: ${t.colors.gray[50]};
    border-bottom: 1px solid ${t.colors.gray[200]};
  }
  
  th {
    padding: 0.75rem 1rem;
    text-align: left;
    font-size: 0.75rem;
    font-weight: ${t.typography.fontWeight.medium};
    color: ${t.colors.gray[600]};
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  td {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    color: ${t.colors.gray[900]};
  }
  
  tbody tr {
    border-bottom: 1px solid ${t.colors.gray[200]};
    &:hover {
      background-color: ${t.colors.gray[50]};
    }
  }
`,Ee=l.span`
  display: inline-flex;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: ${t.typography.fontWeight.medium};
  border-radius: ${t.borderRadius.full};
  
  ${r=>{const s=r.status.toLowerCase();return s.includes("in stock")||s==="completed"?`background-color: ${t.colors.emerald[50]}; color: ${t.colors.emerald[700]};`:s.includes("low stock")||s==="pending"?`background-color: ${t.colors.orange[50]}; color: ${t.colors.orange[700]};`:s.includes("out of stock")?`background-color: ${t.colors.red[50]}; color: ${t.colors.red[700]};`:`background-color: ${t.colors.gray[100]}; color: ${t.colors.gray[700]};`}}
`,Hr=Je`
  0% {
    background-position: -468px 0;
  }
  100% {
    background-position: 468px 0;
  }
`,x=l.div`
  width: ${r=>r.width||"100%"};
  height: ${r=>r.height||"20px"};
  border-radius: ${r=>r.borderRadius||"4px"};
  background: #f6f7f8;
  background-image: linear-gradient(
    to right,
    #f6f7f8 0%,
    #edeef1 20%,
    #f6f7f8 40%,
    #f6f7f8 100%
  );
  background-repeat: no-repeat;
  background-size: 800px 104px;
  display: inline-block;
  position: relative;
  animation: ${Hr} 1.5s linear infinite forwards;
`;l(x)`
  border-radius: 50%;
`;l.div`
  background-color: var(--muted);
  border-radius: calc(var(--radius) - 2px);
  position: relative;
  overflow: hidden;
  
  &::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    transform: translateX(-100%);
    background-image: linear-gradient(
      90deg,
      rgba(255, 255, 255, 0) 0,
      rgba(255, 255, 255, 0.2) 20%,
      rgba(255, 255, 255, 0.5) 60%,
      rgba(255, 255, 255, 0)
    );
    animation: shimmer 2s infinite;
  }

  @keyframes shimmer {
    100% {
      transform: translateX(100%);
    }
  }
`;const Mr=({data:r,loading:s})=>s?e.jsx(k,{columns:{default:1,md:2,lg:4},gap:"1.5rem",children:[1,2,3,4].map(a=>e.jsxs(ce,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx(x,{width:"60%",height:"14px"}),e.jsx(x,{width:"80%",height:"28px",className:"mt-2"}),e.jsx(x,{width:"40%",height:"12px",className:"mt-2"})]}),e.jsx(de,{children:e.jsx(x,{width:"100%",height:"100%",borderRadius:"50%"})})]},a))}):e.jsx(k,{columns:{default:1,md:2,lg:4},gap:"1.5rem",children:r.map(a=>{const o=a.icon;return e.jsxs(ce,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"text-sm text-gray-600 font-medium",children:a.label}),e.jsx("p",{className:"text-2xl font-bold text-gray-900 mt-2",children:a.value}),e.jsxs("div",{className:"flex items-center gap-1 mt-2",children:[a.trend==="up"?e.jsx(X,{size:14,className:"text-emerald-600"}):e.jsx(Qe,{size:14,className:"text-rose-600"}),e.jsx("span",{className:`text-xs font-bold ${a.trend==="up"?"text-emerald-600":"text-rose-600"}`,children:a.change}),e.jsx("span",{className:"text-xs text-slate-400 ml-1",children:"vs last month"})]})]}),e.jsx(de,{children:e.jsx(o,{size:20})})]},a.id)})}),qr=({data:r,loading:s})=>s?e.jsx(k,{columns:{default:1,lg:2},gap:"1.5rem",children:[1,2].map(a=>e.jsxs(J,{children:[e.jsx(x,{width:"40%",height:"20px"}),e.jsx(x,{width:"100%",height:"250px",className:"mt-4"})]},a))}):e.jsxs(k,{columns:{default:1,lg:2},gap:"1.5rem",children:[e.jsxs(J,{children:[e.jsx("h3",{children:"Revenue Trend"}),e.jsx(ee,{width:"100%",height:250,children:e.jsxs(cr,{data:r,children:[e.jsx(re,{strokeDasharray:"3 3",stroke:"#f0f0f0"}),e.jsx(se,{dataKey:"month",tick:{fill:"#6b7280",fontSize:12}}),e.jsx(te,{tick:{fill:"#6b7280",fontSize:12}}),e.jsx(ae,{contentStyle:{backgroundColor:"white",border:"1px solid #e5e7eb",borderRadius:"8px"}}),e.jsx(dr,{type:"monotone",dataKey:"revenue",stroke:"#3b82f6",strokeWidth:2,dot:{fill:"#3b82f6"}})]})})]}),e.jsxs(J,{children:[e.jsx("h3",{children:"Orders per Month"}),e.jsx(ee,{width:"100%",height:250,children:e.jsxs(ur,{data:r,children:[e.jsx(re,{strokeDasharray:"3 3",stroke:"#f0f0f0"}),e.jsx(se,{dataKey:"month",tick:{fill:"#6b7280",fontSize:12}}),e.jsx(te,{tick:{fill:"#6b7280",fontSize:12}}),e.jsx(ae,{contentStyle:{backgroundColor:"white",border:"1px solid #e5e7eb",borderRadius:"8px"}}),e.jsx(mr,{dataKey:"orders",fill:"#3b82f6",radius:[4,4,0,0]})]})})]})]}),Vr=({expandedReports:r,toggleReport:s,onGenerateReport:a,salesData:o,inventoryData:i,financialData:c,supplierData:u})=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs(D,{children:[e.jsxs(w,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(O,{color:"blue",children:e.jsx(fe,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Sales Summary Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Monthly revenue and order statistics"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(E,{variant:"primary",onClick:()=>a("Sales Summary"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(A,{onClick:()=>s("sales"),children:r.includes("sales")?e.jsx(T,{size:20}):e.jsx(S,{size:20})})]})]}),r.includes("sales")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(_,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Month"}),e.jsx("th",{className:"text-right",children:"Revenue"}),e.jsx("th",{className:"text-right",children:"Orders"})]})}),e.jsx("tbody",{children:o.map(n=>e.jsxs("tr",{children:[e.jsx("td",{children:n.month}),e.jsxs("td",{className:"text-right font-medium",children:["₱",n.revenue.toLocaleString()]}),e.jsx("td",{className:"text-right",children:n.orders})]},n.id))})]})})})]}),e.jsxs(D,{children:[e.jsxs(w,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(O,{color:"purple",children:e.jsx(ue,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Inventory Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Current stock levels and warehouse locations"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(E,{variant:"primary",onClick:()=>a("Inventory Report"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(A,{onClick:()=>s("inventory"),children:r.includes("inventory")?e.jsx(T,{size:20}):e.jsx(S,{size:20})})]})]}),r.includes("inventory")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(_,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"SKU"}),e.jsx("th",{children:"Product Name"}),e.jsx("th",{className:"text-right",children:"Stock"}),e.jsx("th",{children:"Warehouse"}),e.jsx("th",{children:"Status"})]})}),e.jsx("tbody",{children:i.map(n=>e.jsxs("tr",{children:[e.jsx("td",{className:"font-mono",children:n.sku}),e.jsx("td",{children:n.name}),e.jsx("td",{className:"text-right font-medium",children:n.stock}),e.jsx("td",{children:n.warehouse}),e.jsx("td",{children:e.jsx(Ee,{status:n.status,children:n.status})})]},n.sku))})]})})})]}),e.jsxs(D,{children:[e.jsxs(w,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(O,{color:"green",children:e.jsx(Q,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Financial Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Revenue, expenses, and profit breakdown"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(E,{variant:"primary",onClick:()=>a("Financial Report"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(A,{onClick:()=>s("financial"),children:r.includes("financial")?e.jsx(T,{size:20}):e.jsx(S,{size:20})})]})]}),r.includes("financial")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(_,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Month"}),e.jsx("th",{className:"text-right",children:"Revenue"}),e.jsx("th",{className:"text-right",children:"Expenses"}),e.jsx("th",{className:"text-right",children:"Profit"})]})}),e.jsx("tbody",{children:c.map(n=>e.jsxs("tr",{children:[e.jsx("td",{children:n.month}),e.jsxs("td",{className:"text-right font-medium text-green-600",children:["₱",n.revenue.toLocaleString()]}),e.jsxs("td",{className:"text-right font-medium text-red-600",children:["₱",n.expenses.toLocaleString()]}),e.jsxs("td",{className:"text-right font-semibold",children:["₱",n.profit.toLocaleString()]})]},n.id))})]})})})]}),e.jsxs(D,{children:[e.jsxs(w,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(O,{color:"orange",children:e.jsx(X,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Supplier Performance Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Ratings, lead times, and delivery metrics"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(E,{variant:"primary",onClick:()=>a("Supplier Performance"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(A,{onClick:()=>s("supplier"),children:r.includes("supplier")?e.jsx(T,{size:20}):e.jsx(S,{size:20})})]})]}),r.includes("supplier")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(_,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Supplier ID"}),e.jsx("th",{children:"Supplier Name"}),e.jsx("th",{className:"text-right",children:"Rating"}),e.jsx("th",{children:"Lead Time"}),e.jsx("th",{className:"text-right",children:"Total Orders"}),e.jsx("th",{className:"text-right",children:"On-Time %"})]})}),e.jsx("tbody",{children:u.map(n=>e.jsxs("tr",{children:[e.jsx("td",{className:"font-mono",children:n.id}),e.jsx("td",{children:n.name}),e.jsxs("td",{className:"text-right font-medium",children:[n.rating,"/5.0"]}),e.jsx("td",{children:n.leadTime}),e.jsx("td",{className:"text-right",children:n.orders}),e.jsxs("td",{className:"text-right font-medium",children:[n.onTime,"%"]})]},n.id))})]})})})]})]}),Kr=({transactions:r,lowStockItems:s,loading:a})=>a?e.jsx(k,{columns:{default:1,lg:2},gap:"1.5rem",children:[1,2].map(o=>e.jsxs($,{padding:"0",children:[e.jsx(w,{children:e.jsx(x,{width:"40%",height:"20px"})}),e.jsx("div",{className:"p-5",children:[1,2,3,4,5].map(i=>e.jsxs("div",{className:"flex gap-4 mb-4",children:[e.jsx(x,{width:"20%",height:"16px"}),e.jsx(x,{width:"40%",height:"16px"}),e.jsx(x,{width:"20%",height:"16px"}),e.jsx(x,{width:"20%",height:"16px"})]},i))})]},o))}):e.jsxs(k,{columns:{default:1,lg:2},gap:"1.5rem",children:[e.jsxs($,{padding:"0",children:[e.jsx(w,{children:e.jsx("h3",{className:"font-medium text-gray-900",children:"Recent Transactions"})}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(_,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Transaction ID"}),e.jsx("th",{children:"Customer"}),e.jsx("th",{children:"Amount"}),e.jsx("th",{children:"Status"})]})}),e.jsx("tbody",{children:r.map(o=>e.jsxs("tr",{children:[e.jsx("td",{children:o.id}),e.jsx("td",{children:o.customer}),e.jsxs("td",{className:"font-medium",children:["₱",o.amount.toLocaleString()]}),e.jsx("td",{children:e.jsx(Ee,{status:o.status,children:o.status})})]},o.id))})]})})]}),e.jsxs($,{padding:"0",children:[e.jsx(w,{children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(xe,{size:18,className:"text-orange-500"}),e.jsx("h3",{className:"font-medium text-gray-900",children:"Low Stock Alerts"})]})}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(_,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"SKU"}),e.jsx("th",{children:"Product"}),e.jsx("th",{children:"Stock"}),e.jsx("th",{children:"Warehouse"})]})}),e.jsx("tbody",{children:s.map(o=>e.jsxs("tr",{children:[e.jsx("td",{className:"font-mono",children:o.sku}),e.jsx("td",{children:o.name}),e.jsx("td",{children:e.jsxs("span",{className:"font-medium text-orange-600",children:[o.stock,"/",o.min]})}),e.jsx("td",{children:o.warehouse})]},o.sku))})]})})]})]}),Wr=F.injectEndpoints({endpoints:r=>({getDashboardStats:r.query({query:()=>"/dashboard/stats",providesTags:["Dashboard"]}),getSalesChart:r.query({query:()=>"/dashboard/sales-chart",providesTags:["Dashboard"]}),getRecentActivity:r.query({query:()=>"/dashboard/activity",providesTags:["Dashboard","Inventory","POS"]})})}),{useGetDashboardStatsQuery:Gr,useGetSalesChartQuery:Jr,useGetRecentActivityQuery:Qr}=Wr,Yr=()=>{const[r,s]=h.useState(["sales"]),{data:a,isLoading:o}=Gr(),{data:i,isLoading:c}=Jr(),{data:u,isLoading:n}=Qr(),m=g=>{let p="",f="";switch(g){case"Sales Summary":f="sales_summary_report.csv",p=`data:text/csv;charset=utf-8,Month,Revenue,Orders
`,i==null||i.forEach(q=>{p+=`${q.month},${q.revenue},${q.orders}
`});break;default:return}const N=encodeURI(p),C=document.createElement("a");C.setAttribute("href",N),C.setAttribute("download",f),document.body.appendChild(C),C.click(),document.body.removeChild(C)},d=g=>{s(p=>p.includes(g)?p.filter(f=>f!==g):[...p,g])},b=[{id:"revenue",label:"Total Revenue",value:a?`₱${a.revenueToday.toLocaleString()}`:"₱0",change:(a==null?void 0:a.revenueChange)||"+0%",trend:"up",icon:Q},{id:"orders",label:"Orders Today",value:(a==null?void 0:a.ordersToday.toString())||"0",change:(a==null?void 0:a.ordersChange)||"+0%",trend:"up",icon:fe},{id:"stock",label:"Low Stock Items",value:(a==null?void 0:a.lowStockItems.toString())||"0",change:(a==null?void 0:a.stockChange)||"0",trend:"down",icon:xe},{id:"profit",label:"Net Profit",value:a?`₱${a.netProfitToday.toLocaleString()}`:"₱0",change:(a==null?void 0:a.profitChange)||"+0%",trend:"up",icon:X}];return e.jsxs(Br,{children:[e.jsx(Mr,{data:b,loading:o}),e.jsx(qr,{data:i||[],loading:c}),e.jsx(Vr,{expandedReports:r,toggleReport:d,onGenerateReport:m,salesData:i||[],inventoryData:(u==null?void 0:u.lowStockItems)||[],financialData:[],supplierData:[]}),e.jsx(Kr,{transactions:(u==null?void 0:u.recentTransactions)||[],lowStockItems:(u==null?void 0:u.lowStockItems)||[],loading:n})]})};function Xr(){return e.jsxs("div",{className:"relative flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40",children:[e.jsx("div",{className:"absolute h-24 w-24 rounded-full border border-emerald-200/60 bg-white/60 blur-sm sm:h-28 sm:w-28"}),e.jsx("div",{className:"absolute inset-0 rounded-full bg-[radial-gradient(circle,_rgba(34,197,94,0.2),_transparent_60%)]"}),e.jsx("div",{className:"absolute bottom-7 h-3 w-20 rounded-full bg-slate-900/15 blur-md sm:w-24"}),e.jsx("div",{className:"absolute left-6 top-8 animate-[hammer-spark_1.5s_ease-in-out_infinite] text-amber-400",children:e.jsx(Z,{size:16})}),e.jsx("div",{className:"absolute right-7 top-11 animate-[hammer-spark_1.5s_ease-in-out_0.25s_infinite] text-red-400",children:e.jsx(Z,{size:14})}),e.jsxs("div",{className:"relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28",children:[e.jsx("div",{className:"absolute bottom-3 h-4 w-16 rounded-full bg-slate-700/80"}),e.jsx("div",{className:"absolute bottom-8 h-12 w-3 rounded-full bg-[linear-gradient(180deg,#e7d3a5_0%,#b08959_100%)]"}),e.jsx("div",{className:"absolute bottom-16 left-1/2 h-12 w-12 -translate-x-1/2 origin-[60%_80%] animate-[hammer-swing_1.5s_cubic-bezier(0.4,0,0.2,1)_infinite] rounded-2xl bg-[linear-gradient(145deg,#f8fafc_0%,#94a3b8_100%)] shadow-[0_10px_24px_rgba(15,23,42,0.18)]",children:e.jsx(Ye,{className:"absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-700",size:22})})]})]})}function Zr(){return e.jsxs("div",{className:"relative flex flex-col items-center animate-[loading-fade_500ms_ease-out]",children:[e.jsx("div",{className:"absolute -left-10 top-2 h-24 w-24 rounded-full bg-emerald-200/40 blur-3xl sm:-left-12 sm:h-28 sm:w-28"}),e.jsx("div",{className:"absolute -right-10 bottom-8 h-24 w-24 rounded-full bg-red-200/35 blur-3xl sm:-right-12 sm:h-28 sm:w-28"}),e.jsx(Xr,{}),e.jsx("div",{className:"mt-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-600 animate-pulse sm:text-sm sm:tracking-[0.28em]",children:"Loading"}),e.jsx("div",{className:"mt-3 h-1.5 w-24 overflow-hidden rounded-full bg-slate-300/70 sm:w-28",children:e.jsx("div",{className:"h-full w-1/2 animate-[loading-line_1.1s_ease-in-out_infinite] rounded-full bg-[linear-gradient(90deg,#166534_0%,#22c55e_50%,#dc2626_100%)]"})})]})}function Ae(){const{isAuthenticated:r,user:s}=M(),a=Y(),[o]=Xe();if(!r||!s)return e.jsx(U,{to:"/login",replace:!0});const i=Ce[s.staff_type],c=Ne[s.staff_type];if(!i||!c)return e.jsx(U,{to:"/login",replace:!0});const u=o.get("to")||c,n=i.includes(u)?u:c;return h.useEffect(()=>{const m=window.setTimeout(()=>{a(n,{replace:!0,state:{fromLoading:!0}})},1600);return()=>window.clearTimeout(m)},[a,n]),e.jsx("div",{className:"flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.2),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(239,68,68,0.16),_transparent_26%),linear-gradient(135deg,_#f4fbf3_0%,_#fffaf6_100%)] px-4 sm:px-6",children:e.jsx(Zr,{})})}const es=h.lazy(()=>y(()=>import("./POSPage-Dj4prL3Z.js"),__vite__mapDeps([0,1,2,3,4,5,6,7,8]))),rs=h.lazy(()=>y(()=>import("./InventoryPage-BawkN0lF.js"),__vite__mapDeps([9,1,2,3,4,7,10,8,5,6]))),ss=h.lazy(()=>y(()=>import("./SupplierPage-MJPABrZe.js"),__vite__mapDeps([11,1,2,3,4,7,8,5,6]))),ts=h.lazy(()=>y(()=>import("./FinancePage-B7x2fcfx.js"),__vite__mapDeps([12,1,2,3,4,5,6,8]))),as=h.lazy(()=>y(()=>import("./UserManagementPage-DkomwyT_.js"),__vite__mapDeps([13,1,2,3,4,8,5,6]))),os=h.lazy(()=>y(()=>import("./TransactionHistory-DiJ5gyxB.js"),__vite__mapDeps([14,1,2,3,4,7,10,8,5,6]))),ns=h.lazy(()=>y(()=>import("./LoginScreen-BVSxfliH.js"),__vite__mapDeps([15,1,2,3,4,8,5,6]))),is=h.lazy(()=>y(()=>import("./ProfileScreen-DhwUp9Yt.js"),__vite__mapDeps([16,1,2,3,4,8,5,6])));function ls(){return e.jsx(h.Suspense,{fallback:e.jsx(Ae,{}),children:e.jsx(ge,{})})}function cs(){return e.jsx(Nr,{children:e.jsx(ls,{})})}const ds=Ze([{Component:cs,children:[{path:"/login",Component:ns},{path:"/loading",Component:Ae},{path:"/",Component:Ur,children:[{index:!0,Component:Yr},{path:"pos",Component:es},{path:"transactions",Component:os},{path:"inventory",Component:rs},{path:"suppliers",Component:ss},{path:"finance",Component:ts},{path:"users",Component:as},{path:"profile",Component:is}]}]}]),us=({...r})=>{const{theme:s="system"}=nr();return e.jsx(ir,{theme:s,className:"toaster group",style:{"--normal-bg":"var(--popover)","--normal-text":"var(--popover-foreground)","--normal-border":"var(--border)"},...r})};function ms(){return e.jsx(er,{store:$r,children:e.jsxs(rr,{theme:t,children:[e.jsx(sr,{router:ds}),e.jsx(us,{position:"top-right",richColors:!0})]})})}tr.createRoot(document.getElementById("root")).render(e.jsx(ms,{}));export{E as B,$ as C,k as G,As as I,Zr as L,Br as P,x as S,Is as a,_s as b,ks as c,$s as d,M as e,F as f,vs as g,Es as h,A as i,Ls as j,Rs as k,Cs as l,Ne as m,Ss as r,kr as s,t,zs as u};
