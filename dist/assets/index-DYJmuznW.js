const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/POSPage-DN_jWZxA.js","assets/vendor-framework-BXV7XU8S.js","assets/vendor-rkGbhId9.js","assets/vendor-framework-BuqMdKp-.css","assets/vendor-viz-D0F2Tbh2.js","assets/vendor-viz-CIGW-MKW.css","assets/vendor-utils-BRTvSGIM.js","assets/InventoryPage-DAFatjB3.js","assets/exportService-CTZFGWN7.js","assets/SupplierPage-D1wdx9U7.js","assets/FinancePage-C3B0cn8y.js","assets/UserManagementPage-sD0Lw_nD.js","assets/TransactionHistory-DOvGoyFL.js","assets/LoginScreen-B0GY2u5l.js","assets/ProfileScreen-lI9bFEME.js"])))=>i.map(i=>d[i]);
import{u as Ee,e as Le,a as m,j as e,s as c,L as De,f as We,S as Oe,h as Fe,P as ce,U as Ue,i as Me,D as q,k as de,l as J,M as Be,C as Ve,m as w,E as ue,n as me,B as Ke,N as D,O as pe,T as G,o as qe,p as he,q as P,t as R,v as fe,w as Q,H as Je,x as Ge,y as Xe,z as Ye,F as Qe,G as Ze,I as er}from"./vendor-framework-BXV7XU8S.js";import{c as y,a as C,b as rr,d as tr,_ as v}from"./vendor-utils-BRTvSGIM.js";import{R as Z,L as sr,C as ee,X as re,Y as te,T as se,a as ar,B as or,b as nr}from"./vendor-viz-D0F2Tbh2.js";import{ap as ir,aq as lr}from"./vendor-rkGbhId9.js";(function(){const r=document.createElement("link").relList;if(r&&r.supports&&r.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const l of n)if(l.type==="childList")for(const h of l.addedNodes)h.tagName==="LINK"&&h.rel==="modulepreload"&&i(h)}).observe(document,{childList:!0,subtree:!0});function a(n){const l={};return n.integrity&&(l.integrity=n.integrity),n.referrerPolicy&&(l.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?l.credentials="include":n.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function i(n){if(n.ep)return;n.ep=!0;const l=a(n);fetch(n.href,l)}})();const T="http://localhost:5257";async function I(t){if(!t.ok)throw{...await t.json().catch(()=>({message:t.statusText})),status:t.status};return t.status===204?{}:t.json()}function z(){const t={"Content-Type":"application/json"},r=localStorage.getItem("token");return r&&(t.Authorization=`Bearer ${r}`),t}const x={async get(t,r){const a=new URL(`${T}${t}`);r&&Object.keys(r).forEach(n=>a.searchParams.append(n,String(r[n])));const i=await fetch(a.toString(),{method:"GET",headers:z()});return I(i)},async post(t,r){const a=await fetch(`${T}${t}`,{method:"POST",headers:z(),body:JSON.stringify(r)});return I(a)},async put(t,r){const a=await fetch(`${T}${t}`,{method:"PUT",headers:z(),body:JSON.stringify(r)});return I(a)},async delete(t){const r=await fetch(`${T}${t}`,{method:"DELETE",headers:z()});return I(r)}},X={async getProducts(t){return x.get("/api/inventory",t)},async createProduct(t){return x.post("/api/inventory",t)},async updateProduct(t,r){return x.put(`/api/inventory/${t}`,r)}},cr={products:[],totalRecords:0,totalPages:0,currentPage:1,history:[],restockRequests:[],loading:!1,error:null},F=y("inventory/fetchProducts",async(t={pageNumber:1,pageSize:50})=>await X.getProducts(t)),dr=y("inventory/addProduct",async t=>await X.createProduct(t)),ur=y("inventory/updateProduct",async({id:t,product:r})=>(await X.updateProduct(t,r),{id:t,product:r})),ge=C({name:"inventory",initialState:cr,reducers:{setHistory:(t,r)=>{t.history=r.payload},setRestockRequests:(t,r)=>{t.restockRequests=r.payload},setCurrentPage:(t,r)=>{t.currentPage=r.payload}},extraReducers:t=>{t.addCase(F.pending,r=>{r.loading=!0,r.error=null}).addCase(F.fulfilled,(r,a)=>{r.loading=!1,r.products=a.payload.data,r.totalRecords=a.payload.totalRecords,r.totalPages=a.payload.totalPages,r.currentPage=a.payload.pageNumber}).addCase(F.rejected,(r,a)=>{r.loading=!1,r.error=a.error.message||"Failed to fetch products"}).addCase(dr.fulfilled,(r,a)=>{r.products.unshift(a.payload),r.totalRecords+=1}).addCase(ur.fulfilled,(r,a)=>{const i=r.products.findIndex(n=>n.product_id===a.payload.id);i!==-1&&(r.products[i]={...r.products[i],...a.payload.product})})}}),{setHistory:pt,setRestockRequests:ht,setCurrentPage:ft}=ge.actions,mr=ge.reducer,xe={async getSuppliers(t){return x.get("/api/suppliers",t)},async getSupplier(t){return x.get(`/api/suppliers/${t}`)},async createSupplier(t){return x.post("/api/suppliers",t)},async updateSupplier(t,r){return x.put(`/api/suppliers/${t}`,r)},async restock(t,r){return x.post(`/api/suppliers/${t}/restock`,r)}},pr={suppliers:[],totalRecords:0,totalPages:0,currentPage:1,performance:[],purchaseOrders:[],loading:!1,error:null},U=y("suppliers/fetchSuppliers",async(t={pageNumber:1,pageSize:50})=>await xe.getSuppliers(t)),gt=y("suppliers/restock",async({supplierId:t,request:r})=>await xe.restock(t,r)),ye=C({name:"suppliers",initialState:pr,reducers:{setCurrentPage:(t,r)=>{t.currentPage=r.payload}},extraReducers:t=>{t.addCase(U.pending,r=>{r.loading=!0}).addCase(U.fulfilled,(r,a)=>{r.loading=!1,r.suppliers=a.payload.data,r.totalRecords=a.payload.totalRecords,r.totalPages=a.payload.totalPages,r.currentPage=a.payload.pageNumber}).addCase(U.rejected,(r,a)=>{r.loading=!1,r.error=a.error.message||"Failed to fetch suppliers"})}}),{setCurrentPage:xt}=ye.actions,hr=ye.reducer;function ae(t,r){if(typeof window>"u")return r;const a=window.localStorage.getItem(t);if(!a)return r;try{return JSON.parse(a)}catch{return r}}function oe(t,r){typeof window>"u"||window.localStorage.setItem(t,JSON.stringify(r))}const be="erp.staffs.v2",je="erp.staff-information.v2",fr={users:ae(be,[]),information:ae(je,[])},ve=C({name:"users",initialState:fr,reducers:{setUsers:(t,r)=>{t.users=r.payload,oe(be,r.payload)},setInformation:(t,r)=>{t.information=r.payload,oe(je,r.payload)}}}),{setUsers:yt,setInformation:bt}=ve.actions,gr=ve.reducer,we={async getTransactionHistory(t){return x.get("/api/pos/history",t)},async createTransaction(t){return x.post("/api/pos/transaction",t)}},xr={orders:[],totalRecords:0,totalPages:0,currentPage:1,cart:[],loading:!1,error:null},M=y("pos/fetchHistory",async(t={pageNumber:1,pageSize:50})=>await we.getTransactionHistory(t)),B=y("pos/createTransaction",async t=>await we.createTransaction(t)),$e=C({name:"pos",initialState:xr,reducers:{addToCart:(t,r)=>{const a=t.cart.find(i=>i.product_id===r.payload.product_id);a?a.quantity+=1:t.cart.push(r.payload)},removeFromCart:(t,r)=>{t.cart=t.cart.filter(a=>a.product_id!==r.payload)},updateCartQuantity:(t,r)=>{const a=t.cart.find(i=>i.product_id===r.payload.product_id);a&&(a.quantity=Math.max(0,a.quantity+r.payload.delta),a.quantity===0&&(t.cart=t.cart.filter(i=>i.product_id!==r.payload.product_id)))},clearCart:t=>{t.cart=[]},setCurrentPage:(t,r)=>{t.currentPage=r.payload}},extraReducers:t=>{t.addCase(M.pending,r=>{r.loading=!0,r.error=null}).addCase(M.fulfilled,(r,a)=>{r.loading=!1,r.orders=a.payload.data,r.totalRecords=a.payload.totalRecords,r.totalPages=a.payload.totalPages,r.currentPage=a.payload.pageNumber}).addCase(M.rejected,(r,a)=>{r.loading=!1,r.error=a.error.message||"Failed to fetch order history"}).addCase(B.pending,r=>{r.loading=!0}).addCase(B.fulfilled,(r,a)=>{r.loading=!1,r.orders.unshift(a.payload),r.totalRecords+=1,r.cart=[]}).addCase(B.rejected,(r,a)=>{r.loading=!1,r.error=a.error.message||"Failed to process transaction"})}}),{addToCart:jt,removeFromCart:vt,updateCartQuantity:wt,clearCart:$t,setCurrentPage:St}=$e.actions,yr=$e.reducer,Se={async getExpenses(t){return x.get("/api/finance/expenses",t)},async createExpense(t){return x.post("/api/finance/expenses",t)}},br={taxConfiguration:{tax_configuration_id:1,percentage:12,updated_at:new Date().toISOString(),updated_by:"System"},taxHistory:[],deliveryFees:[],expenses:[],totalRecords:0,totalPages:0,currentPage:1,loading:!1,error:null},V=y("finance/fetchExpenses",async(t={pageNumber:1,pageSize:50})=>await Se.getExpenses(t)),jr=y("finance/addExpense",async t=>await Se.createExpense(t)),ke=C({name:"finance",initialState:br,reducers:{setTaxConfiguration:(t,r)=>{t.taxConfiguration=r.payload},setTaxHistory:(t,r)=>{t.taxHistory=r.payload},setDeliveryFees:(t,r)=>{t.deliveryFees=r.payload},setCurrentPage:(t,r)=>{t.currentPage=r.payload}},extraReducers:t=>{t.addCase(V.pending,r=>{r.loading=!0}).addCase(V.fulfilled,(r,a)=>{r.loading=!1,r.expenses=a.payload.data,r.totalRecords=a.payload.totalRecords,r.totalPages=a.payload.totalPages,r.currentPage=a.payload.pageNumber}).addCase(V.rejected,(r,a)=>{r.loading=!1,r.error=a.error.message||"Failed to fetch expenses"}).addCase(jr.fulfilled,(r,a)=>{r.expenses.unshift(a.payload),r.totalRecords+=1})}}),{setTaxConfiguration:kt,setTaxHistory:_t,setDeliveryFees:Nt,setCurrentPage:Ct}=ke.actions,vr=ke.reducer,wr=rr({reducer:{inventory:mr,suppliers:hr,users:gr,pos:yr,finance:vr}}),Pt=()=>Le(),Rt=Ee,$r="https://rdrgznhuctlcrhnkfmwq.supabase.co",Sr="sb_publishable_emlB3qVHx3rZGvvtBCATkg_wf-FwFd2",kr=tr($r,Sr),_e={admin:"/",cashier:"/pos",inventory_manager:"/inventory"},Ne={admin:["/","/transactions","/inventory","/suppliers","/finance","/users","/profile"],cashier:["/pos","/transactions","/profile"],inventory_manager:["/inventory","/suppliers","/profile"]},j="hardware-erp-auth",Ce=m.createContext(void 0);function K(t){return t==="admin"||t==="cashier"||t==="inventory_manager"}function _r({children:t}){const[r,a]=m.useState(null);m.useEffect(()=>{const u=window.localStorage.getItem(j);if(u)try{const d=JSON.parse(u);if(typeof d.staff_id=="string"&&K(d.staff_type)&&typeof d.email=="string"&&typeof d.firstname=="string"&&typeof d.lastname=="string"){a({staff_id:d.staff_id,staff_type:d.staff_type,email:d.email,firstname:d.firstname,lastname:d.lastname});return}if(K(d.role)){window.localStorage.removeItem(j);return}window.localStorage.removeItem(j)}catch{window.localStorage.removeItem(j)}},[]);const i=async({username:u,password:d})=>{const b=u.trim().toLowerCase();if(!b||!d)return{success:!1,message:"Enter your staff ID/email and password."};try{const{data:f,error:p}=await kr.rpc("authenticate_staff",{login_identifier:b,login_password:d});if(p)throw p;const g=f==null?void 0:f[0];if(!g||!K(g.staff_type))return{success:!1,message:"Incorrect staff ID/email or password."};const _={staff_id:g.staff_id,staff_type:g.staff_type,email:g.email,firstname:g.firstname??"",lastname:g.lastname??""};return a(_),window.localStorage.setItem(j,JSON.stringify(_)),{success:!0,role:_.staff_type}}catch(f){return console.error("Login connection error:",f),{success:!1,message:"Unable to connect to the login database."}}},n=()=>{a(null),window.localStorage.removeItem(j)},l=u=>{if(!r)return;const d={...r,staff_type:u};a(d),window.localStorage.setItem(j,JSON.stringify(d))},h=u=>{if(!r)return;const d={...r,firstname:u.firstname??r.firstname,lastname:u.lastname??r.lastname};a(d),window.localStorage.setItem(j,JSON.stringify(d))},o=m.useMemo(()=>({user:r,isAuthenticated:!!r,login:i,logout:n,switchRole:l,updateUserProfile:h}),[r]);return e.jsx(Ce.Provider,{value:o,children:t})}function O(){const t=m.useContext(Ce);if(!t)throw new Error("useAuth must be used within an AuthProvider");return t}const s={colors:{primary:"#030213",primaryForeground:"oklch(1 0 0)",secondary:"oklch(0.95 0.0058 264.53)",secondaryForeground:"#030213",background:"#ffffff",foreground:"oklch(0.145 0 0)",card:"#ffffff",cardForeground:"oklch(0.145 0 0)",popover:"oklch(1 0 0)",popoverForeground:"oklch(0.145 0 0)",muted:"#ececf0",mutedForeground:"#717182",accent:"#e9ebef",accentForeground:"#030213",destructive:"#d4183d",destructiveForeground:"#ffffff",border:"rgba(0, 0, 0, 0.1)",input:"transparent",inputBackground:"#f3f3f5",ring:"oklch(0.708 0 0)",emerald:{50:"#ecfdf5",100:"#d1fae5",200:"#a7f3d0",400:"#34d399",600:"#059669",700:"#047857"},blue:{50:"#eff6ff",100:"#dbeafe",200:"#bfdbfe",400:"#60a5fa",600:"#2563eb",700:"#1d4ed8"},red:{50:"#fef2f2",100:"#fee2e2",200:"#fecaca",500:"#ef4444",600:"#dc2626",700:"#b91c1c"},slate:{400:"#94a3b8",500:"#64748b",600:"#475569",700:"#334155",900:"#0f172a"},gray:{50:"#f9fafb",100:"#f3f4f6",200:"#e5e7eb",300:"#d1d5db",400:"#9ca3af",500:"#6b7280",600:"#4b5563",700:"#374151",800:"#1f2937",900:"#111827"},orange:{50:"#fff7ed",100:"#ffedd5",500:"#f59e0b",600:"#d97706",700:"#b45309"},purple:{50:"#f5f3ff",100:"#ede9fe",600:"#7c3aed",700:"#6d28d9"},white:"#ffffff",black:"#000000",transparent:"transparent",overlay:"rgba(0, 0, 0, 0.5)",glassBackground:"rgba(255, 255, 255, 0.95)"},borderRadius:{sm:"calc(0.625rem - 4px)",md:"calc(0.625rem - 2px)",lg:"0.625rem",xl:"calc(0.625rem + 4px)",full:"9999px"},typography:{fontFamily:'"Poppins", ui-sans-serif, system-ui, sans-serif',fontSize:"16px",fontWeight:{normal:400,medium:500,semibold:600,bold:700}},shadows:{sm:"0 1px 2px 0 rgb(0 0 0 / 0.05)",md:"0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",lg:"0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",xl:"0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"},transitions:{default:"all 0.3s ease",fast:"all 0.15s ease"}},Nr=c.div`
  display: flex;
  height: 100vh;
  background: linear-gradient(to bottom right, ${s.colors.emerald[50]}, ${s.colors.white}, ${s.colors.red[50]});
`,Cr=c.aside`
  border-right: 1px solid ${s.colors.emerald[100]};
  background-color: ${s.colors.glassBackground};
  backdrop-filter: blur(4px);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  width: ${t=>t.collapsed?"4rem":"16rem"};
`,Pr=c.div`
  height: 4rem;
  display: flex;
  items-center: center;
  justify-content: space-between;
  padding: 0 0.75rem;
  border-bottom: 1px solid ${s.colors.emerald[100]};
  
  @media (min-width: 640px) {
    padding: 0 1rem;
  }
`,Rr=c.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`,ne=c.img`
  height: 2.5rem;
  width: 2.5rem;
  border-radius: ${s.borderRadius.xl};
  border: 1px solid ${s.colors.emerald[100]};
  object-fit: cover;
`,Tr=c.nav`
  flex: 1;
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`,Ir=c(De)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border-radius: ${s.borderRadius.lg};
  transition: background-color 0.2s ease;
  text-decoration: none;
  
  ${t=>t.active?`
    background-color: ${s.colors.emerald[50]};
    color: ${s.colors.emerald[700]};
  `:`
    color: ${s.colors.slate[700]};
    &:hover {
      background-color: ${s.colors.red[50]};
    }
  `}
`,zr=c.div`
  border-top: 1px solid ${s.colors.emerald[100]};
  padding: 0.75rem;
`,Pe=c.button`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  border-radius: ${s.borderRadius.xl};
  border: 1px solid ${s.colors.emerald[100]};
  background-color: ${s.colors.white};
  padding: 0.5rem 0.75rem;
  transition: background-color 0.2s ease;
  cursor: pointer;
  
  &:hover {
    background-color: ${s.colors.emerald[50]};
  }
`,Re=c.div`
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: linear-gradient(to bottom right, ${s.colors.emerald[600]}, ${s.colors.red[600]});
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${s.colors.white};
  font-size: 0.875rem;
`,Ar=c.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`,Hr=c.header`
  height: 4rem;
  background-color: ${s.colors.white}e6;
  border-bottom: 1px solid ${s.colors.emerald[100]};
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
`,Te=c.div`
  position: absolute;
  ${t=>t.alignment==="right"?"right: 0;":"left: 0;"}
  z-index: 20;
  margin-top: 0.5rem;
  width: 13rem;
  overflow: hidden;
  border-radius: ${s.borderRadius.xl};
  border: 1px solid ${s.colors.emerald[100]};
  background-color: ${s.colors.white};
  box-shadow: ${s.shadows.lg};
`,W=c.button`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  font-weight: ${s.typography.fontWeight.medium};
  transition: background-color 0.2s ease;
  background: transparent;
  border: none;
  cursor: pointer;
  
  ${t=>t.variant==="danger"?`
    color: ${s.colors.red[700]};
    &:hover { background-color: ${s.colors.red[50]}; }
  `:`
    color: ${s.colors.slate[700]};
    &:hover { background-color: ${s.colors.emerald[50]}; }
  `}
  
  &:not(:last-child) {
    border-bottom: 1px solid ${s.colors.emerald[100]};
  }
`,Er=[{path:"/",icon:We,label:"Dashboard",roles:["admin"]},{path:"/pos",icon:Oe,label:"Sales",roles:["cashier"]},{path:"/transactions",icon:Fe,label:"Transactions",roles:["admin","cashier"]},{path:"/inventory",icon:ce,label:"Inventory",roles:["admin","inventory_manager"]},{path:"/suppliers",icon:Ue,label:"Suppliers",roles:["admin","inventory_manager"]},{path:"/users",icon:Me,label:"User Management",roles:["admin"]},{path:"/finance",icon:q,label:"Finance",roles:["admin"]}],ie={"/":{title:"Dashboard Overview",subtitle:"Real-time metrics and system status"},"/pos":{title:"Point of Sale",subtitle:"Process sales and create customer orders"},"/transactions":{title:"Transaction History",subtitle:"View and manage all sales transactions"},"/inventory":{title:"Inventory Management",subtitle:"Track and manage product stock levels"},"/suppliers":{title:"Supplier Management",subtitle:"Manage suppliers and procurement"},"/users":{title:"User Management",subtitle:"Create, edit, and control staff access"},"/finance":{title:"Finance Dashboard",subtitle:"Financial overview and accounting"},"/profile":{title:"My Profile",subtitle:"View your account and staff information"}},Ie=t=>{switch(t){case"admin":return"Admin";case"cashier":return"Cashier";case"inventory_manager":return"Inventory Manager";default:return t}},ze=t=>{switch(t){case"admin":return"A";case"cashier":return"C";case"inventory_manager":return"I";default:return"U"}},Lr=({collapsed:t,onToggle:r,navItems:a})=>{const[i,n]=m.useState(!1),l=de(),h=J(),{user:o,logout:u}=O();return o?e.jsxs(Cr,{collapsed:t,children:[e.jsxs(Pr,{children:[!t&&e.jsxs(Rr,{children:[e.jsx(ne,{src:"/logo.jpg",alt:"Hardware ERP logo"}),e.jsx("div",{children:e.jsx("span",{className:"block font-semibold text-slate-900 text-sm xl:text-base",children:"FLOREMI"})})]}),t&&e.jsx(ne,{src:"/logo.jpg",alt:"Hardware ERP logo"}),e.jsx("button",{onClick:r,className:"p-2 hover:bg-emerald-50 rounded-lg text-slate-600",children:t?e.jsx(Be,{size:20}):e.jsx(Ve,{size:20})})]}),e.jsx(Tr,{children:a.map(d=>{const b=d.icon,f=l.pathname===d.path;return e.jsxs(Ir,{to:`/loading?to=${encodeURIComponent(d.path)}`,active:f,children:[e.jsx(b,{size:20}),!t&&e.jsx("span",{children:d.label})]},d.path)})}),o.staff_type==="cashier"&&!t&&e.jsx(zr,{children:e.jsxs("div",{className:"relative",children:[e.jsxs(Pe,{onClick:()=>n(!i),children:[e.jsx(Re,{children:ze(o.staff_type)}),e.jsxs("div",{className:"min-w-0 flex-1 text-left",children:[e.jsx("div",{className:"text-sm font-medium text-slate-900 truncate",children:`${o.firstname} ${o.lastname}`.trim()}),e.jsx("div",{className:"text-xs text-slate-500",children:Ie(o.staff_type)})]}),e.jsx(w,{size:16,className:"text-slate-400"})]}),i&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"fixed inset-0 z-10",onClick:()=>n(!1)}),e.jsxs(Te,{children:[e.jsxs(W,{onClick:()=>{h("/loading?to=%2Fprofile"),n(!1)},children:[e.jsx(ue,{size:16}),"View Profile"]}),e.jsxs(W,{variant:"danger",onClick:()=>{u(),n(!1)},children:[e.jsx(me,{size:16}),"Sign out"]})]})]})]})})]}):null},Dr=({title:t,subtitle:r,showNotifications:a,showProfile:i})=>{const[n,l]=m.useState(!1),h=J(),{user:o,logout:u}=O();return o?e.jsxs(Hr,{children:[e.jsxs("div",{className:"min-w-0 flex-1 pr-4",children:[e.jsx("div",{className:"truncate text-base font-semibold text-slate-900 sm:text-lg",children:t}),e.jsx("div",{className:"truncate text-xs text-slate-500",children:r})]}),e.jsxs("div",{className:"flex items-center gap-2 sm:gap-4",children:[a&&e.jsxs("button",{className:"relative p-2 hover:bg-red-50 rounded-lg text-slate-600",children:[e.jsx(Ke,{size:20}),e.jsx("span",{className:"absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"})]}),i&&e.jsxs("div",{className:"relative",children:[e.jsxs(Pe,{onClick:()=>l(!n),children:[e.jsx(Re,{children:ze(o.staff_type)}),e.jsxs("div",{className:"hidden min-w-0 text-left sm:block",children:[e.jsx("div",{className:"text-sm font-medium text-slate-900 truncate",children:`${o.firstname} ${o.lastname}`.trim()}),e.jsx("div",{className:"text-xs text-slate-500",children:Ie(o.staff_type)})]}),e.jsx(w,{size:16,className:"text-slate-400"})]}),n&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"fixed inset-0 z-10",onClick:()=>l(!1)}),e.jsxs(Te,{alignment:"right",children:[e.jsxs(W,{onClick:()=>{h("/loading?to=%2Fprofile"),l(!1)},children:[e.jsx(ue,{size:16}),"View Profile"]}),e.jsxs(W,{variant:"danger",onClick:()=>{u(),l(!1)},children:[e.jsx(me,{size:16}),"Sign out"]})]})]})]})]})]}):null},Wr=()=>{const[t,r]=m.useState(!1),a=de(),{user:i,isAuthenticated:n}=O();if(m.useEffect(()=>{const p=()=>{r(window.innerWidth<1024)};return p(),window.addEventListener("resize",p),()=>window.removeEventListener("resize",p)},[]),!n||!i)return e.jsx(D,{to:"/login",replace:!0});const l=Er.filter(p=>p.roles.includes(i.staff_type)),o=Ne[i.staff_type].includes(a.pathname),u=ie[a.pathname]??ie["/"],d=!0,b=i.staff_type!=="cashier",f=i.staff_type==="cashier"&&a.pathname==="/pos";return o?e.jsxs(Nr,{children:[e.jsx(Lr,{collapsed:t,onToggle:()=>r(!t),navItems:l}),e.jsxs(Ar,{children:[!f&&e.jsx(Dr,{title:u.title,subtitle:u.subtitle,showNotifications:b,showProfile:d}),e.jsx("main",{className:"flex-1 overflow-auto",children:e.jsx(pe,{})})]})]}):e.jsx(D,{to:_e[i.staff_type],replace:!0})},Or=c.div`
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
`,k=c.div`
  background-color: ${s.colors.card};
  border-radius: ${s.borderRadius.lg};
  border: 1px solid ${s.colors.gray[200]};
  padding: ${t=>t.padding||"1.25rem"};
  box-shadow: ${s.shadows.sm};
  transition: ${s.transitions.default};
`,Tt=c(k)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  
  .label {
    font-size: 0.875rem;
    color: ${s.colors.gray[600]};
  }
  
  .value {
    font-size: 1.5rem;
    font-weight: ${s.typography.fontWeight.semibold};
    color: ${s.colors.gray[900]};
    margin-top: 0.5rem;
  }
  
  .icon-wrapper {
    width: 2.5rem;
    height: 2.5rem;
    border-radius: ${s.borderRadius.lg};
    display: flex;
    align-items: center;
    justify-content: center;
  }
`,It=c.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: ${s.typography.fontWeight.medium};
  border-radius: ${s.borderRadius.sm};
  
  ${t=>{switch(t.variant){case"success":return`
          background-color: ${s.colors.emerald[50]};
          color: ${s.colors.emerald[700]};
        `;case"info":return`
          background-color: ${s.colors.blue[50]};
          color: ${s.colors.blue[700]};
        `;case"danger":return`
          background-color: ${s.colors.red[50]};
          color: ${s.colors.red[700]};
        `;case"warning":return`
          background-color: #fffbeb;
          color: #b45309;
        `;default:return`
          background-color: ${s.colors.gray[100]};
          color: ${s.colors.gray[700]};
        `}}}
`,A=c.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: ${s.typography.fontWeight.medium};
  border-radius: ${s.borderRadius.lg};
  transition: ${s.transitions.fast};
  cursor: pointer;
  border: 1px solid transparent;

  ${t=>{switch(t.variant){case"primary":return`
          background-color: ${s.colors.blue[600]};
          color: white;
          &:hover { background-color: ${s.colors.blue[700]}; }
        `;case"secondary":return`
          background-color: ${s.colors.gray[100]};
          color: ${s.colors.gray[700]};
          &:hover { background-color: ${s.colors.gray[200]}; }
        `;case"outline":return`
          background-color: transparent;
          border-color: ${s.colors.gray[200]};
          color: ${s.colors.gray[700]};
          &:hover { background-color: ${s.colors.gray[50]}; border-color: ${s.colors.gray[300]}; }
        `;case"success":return`
          background-color: ${s.colors.emerald[600]};
          color: white;
          &:hover { background-color: ${s.colors.emerald[700]}; }
        `;case"danger":return`
          background-color: ${s.colors.red[600]};
          color: white;
          &:hover { background-color: ${s.colors.red[700]}; }
        `;default:return`
          background-color: ${s.colors.blue[600]};
          color: white;
          &:hover { background-color: ${s.colors.blue[700]}; }
        `}}}
`,zt=c.input`
  width: 100%;
  padding: 0.5rem 1rem;
  border: 1px solid ${s.colors.gray[300]};
  border-radius: ${s.borderRadius.lg};
  font-size: 0.875rem;
  transition: ${s.transitions.fast};
  
  &:focus {
    outline: none;
    border-color: ${s.colors.blue[600]};
    box-shadow: 0 0 0 2px ${s.colors.blue[50]};
  }
`,H=c.button`
  padding: 0.5rem;
  border-radius: ${s.borderRadius.lg};
  color: ${s.colors.gray[600]};
  transition: ${s.transitions.fast};
  cursor: pointer;
  
  &:hover {
    background-color: ${s.colors.gray[100]};
    color: ${s.colors.gray[900]};
  }
`,Y=c.div`
  display: grid;
  grid-template-columns: repeat(${t=>{var r;return((r=t.columns)==null?void 0:r.default)||1}}, minmax(0, 1fr));
  gap: ${t=>t.gap||"1rem"};
  
  @media (min-width: 768px) {
    grid-template-columns: repeat(${t=>{var r,a;return((r=t.columns)==null?void 0:r.md)||((a=t.columns)==null?void 0:a.default)||1}}, minmax(0, 1fr));
  }
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(${t=>{var r,a,i;return((r=t.columns)==null?void 0:r.lg)||((a=t.columns)==null?void 0:a.md)||((i=t.columns)==null?void 0:i.default)||1}}, minmax(0, 1fr));
  }
`;c.div`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 1.5rem;
  
  @media (min-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;const Fr=c(k)`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
`,Ur=c.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${s.borderRadius.lg};
  background-color: ${s.colors.blue[50]};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${s.colors.blue[600]};
`,le=c(k)`
  h3 {
    font-weight: ${s.typography.fontWeight.medium};
    color: ${s.colors.gray[900]};
    margin-bottom: 1rem;
  }
`,E=c(k)`
  padding: 0;
  overflow: hidden;
`,$=c.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.25rem;
  border-bottom: 1px solid ${s.colors.gray[200]};
`,L=c.div`
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${s.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  
  ${t=>{switch(t.color){case"blue":return`background-color: ${s.colors.blue[50]}; color: ${s.colors.blue[600]};`;case"purple":return`background-color: ${s.colors.purple[50]}; color: ${s.colors.purple[600]};`;case"green":return`background-color: ${s.colors.emerald[50]}; color: ${s.colors.emerald[600]};`;case"orange":return`background-color: ${s.colors.orange[50]}; color: ${s.colors.orange[600]};`}}}
`,S=c.table`
  width: 100%;
  border-collapse: collapse;
  
  thead {
    background-color: ${s.colors.gray[50]};
    border-bottom: 1px solid ${s.colors.gray[200]};
  }
  
  th {
    padding: 0.75rem 1rem;
    text-align: left;
    font-size: 0.75rem;
    font-weight: ${s.typography.fontWeight.medium};
    color: ${s.colors.gray[600]};
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  
  td {
    padding: 0.75rem 1rem;
    font-size: 0.875rem;
    color: ${s.colors.gray[900]};
  }
  
  tbody tr {
    border-bottom: 1px solid ${s.colors.gray[200]};
    &:hover {
      background-color: ${s.colors.gray[50]};
    }
  }
`,Ae=c.span`
  display: inline-flex;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-weight: ${s.typography.fontWeight.medium};
  border-radius: ${s.borderRadius.full};
  
  ${t=>{const r=t.status.toLowerCase();return r.includes("in stock")||r==="completed"?`background-color: ${s.colors.emerald[50]}; color: ${s.colors.emerald[700]};`:r.includes("low stock")||r==="pending"?`background-color: ${s.colors.orange[50]}; color: ${s.colors.orange[700]};`:r.includes("out of stock")?`background-color: ${s.colors.red[50]}; color: ${s.colors.red[700]};`:`background-color: ${s.colors.gray[100]}; color: ${s.colors.gray[700]};`}}
`,Mr=({data:t})=>e.jsx(Y,{columns:{default:1,md:2,lg:4},gap:"1.5rem",children:t.map(r=>{const a=r.icon;return e.jsxs(Fr,{children:[e.jsxs("div",{className:"flex-1",children:[e.jsx("p",{className:"text-sm text-gray-600",children:r.label}),e.jsx("p",{className:"text-2xl font-semibold text-gray-900 mt-2",children:r.value}),e.jsxs("div",{className:"flex items-center gap-1 mt-2",children:[r.trend==="up"?e.jsx(G,{size:14,className:"text-green-600"}):e.jsx(qe,{size:14,className:"text-red-600"}),e.jsx("span",{className:`text-xs font-medium ${r.trend==="up"?"text-green-600":"text-red-600"}`,children:r.change}),e.jsx("span",{className:"text-xs text-gray-500 ml-1",children:"vs last month"})]})]}),e.jsx(Ur,{children:e.jsx(a,{size:20})})]},r.id)})}),Br=({data:t})=>e.jsxs(Y,{columns:{default:1,lg:2},gap:"1.5rem",children:[e.jsxs(le,{children:[e.jsx("h3",{children:"Revenue Trend"}),e.jsx(Z,{width:"100%",height:250,children:e.jsxs(sr,{data:t,children:[e.jsx(ee,{strokeDasharray:"3 3",stroke:"#f0f0f0"}),e.jsx(re,{dataKey:"month",tick:{fill:"#6b7280",fontSize:12}}),e.jsx(te,{tick:{fill:"#6b7280",fontSize:12}}),e.jsx(se,{contentStyle:{backgroundColor:"white",border:"1px solid #e5e7eb",borderRadius:"8px"}}),e.jsx(ar,{type:"monotone",dataKey:"revenue",stroke:"#3b82f6",strokeWidth:2,dot:{fill:"#3b82f6"}})]})})]}),e.jsxs(le,{children:[e.jsx("h3",{children:"Orders per Month"}),e.jsx(Z,{width:"100%",height:250,children:e.jsxs(or,{data:t,children:[e.jsx(ee,{strokeDasharray:"3 3",stroke:"#f0f0f0"}),e.jsx(re,{dataKey:"month",tick:{fill:"#6b7280",fontSize:12}}),e.jsx(te,{tick:{fill:"#6b7280",fontSize:12}}),e.jsx(se,{contentStyle:{backgroundColor:"white",border:"1px solid #e5e7eb",borderRadius:"8px"}}),e.jsx(nr,{dataKey:"orders",fill:"#3b82f6",radius:[4,4,0,0]})]})})]})]}),Vr=({expandedReports:t,toggleReport:r,onGenerateReport:a,salesData:i,inventoryData:n,financialData:l,supplierData:h})=>e.jsxs("div",{className:"space-y-4",children:[e.jsxs(E,{children:[e.jsxs($,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(L,{color:"blue",children:e.jsx(he,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Sales Summary Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Monthly revenue and order statistics"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(A,{variant:"primary",onClick:()=>a("Sales Summary"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(H,{onClick:()=>r("sales"),children:t.includes("sales")?e.jsx(R,{size:20}):e.jsx(w,{size:20})})]})]}),t.includes("sales")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(S,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Month"}),e.jsx("th",{className:"text-right",children:"Revenue"}),e.jsx("th",{className:"text-right",children:"Orders"})]})}),e.jsx("tbody",{children:i.map(o=>e.jsxs("tr",{children:[e.jsx("td",{children:o.month}),e.jsxs("td",{className:"text-right font-medium",children:["$",o.revenue.toLocaleString()]}),e.jsx("td",{className:"text-right",children:o.orders})]},o.id))})]})})})]}),e.jsxs(E,{children:[e.jsxs($,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(L,{color:"purple",children:e.jsx(ce,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Inventory Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Current stock levels and warehouse locations"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(A,{variant:"primary",onClick:()=>a("Inventory Report"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(H,{onClick:()=>r("inventory"),children:t.includes("inventory")?e.jsx(R,{size:20}):e.jsx(w,{size:20})})]})]}),t.includes("inventory")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(S,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"SKU"}),e.jsx("th",{children:"Product Name"}),e.jsx("th",{className:"text-right",children:"Stock"}),e.jsx("th",{children:"Warehouse"}),e.jsx("th",{children:"Status"})]})}),e.jsx("tbody",{children:n.map(o=>e.jsxs("tr",{children:[e.jsx("td",{className:"font-mono",children:o.sku}),e.jsx("td",{children:o.name}),e.jsx("td",{className:"text-right font-medium",children:o.stock}),e.jsx("td",{children:o.warehouse}),e.jsx("td",{children:e.jsx(Ae,{status:o.status,children:o.status})})]},o.sku))})]})})})]}),e.jsxs(E,{children:[e.jsxs($,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(L,{color:"green",children:e.jsx(q,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Financial Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Revenue, expenses, and profit breakdown"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(A,{variant:"primary",onClick:()=>a("Financial Report"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(H,{onClick:()=>r("financial"),children:t.includes("financial")?e.jsx(R,{size:20}):e.jsx(w,{size:20})})]})]}),t.includes("financial")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(S,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Month"}),e.jsx("th",{className:"text-right",children:"Revenue"}),e.jsx("th",{className:"text-right",children:"Expenses"}),e.jsx("th",{className:"text-right",children:"Profit"})]})}),e.jsx("tbody",{children:l.map(o=>e.jsxs("tr",{children:[e.jsx("td",{children:o.month}),e.jsxs("td",{className:"text-right font-medium text-green-600",children:["$",o.revenue.toLocaleString()]}),e.jsxs("td",{className:"text-right font-medium text-red-600",children:["$",o.expenses.toLocaleString()]}),e.jsxs("td",{className:"text-right font-semibold",children:["$",o.profit.toLocaleString()]})]},o.id))})]})})})]}),e.jsxs(E,{children:[e.jsxs($,{children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx(L,{color:"orange",children:e.jsx(G,{size:20})}),e.jsxs("div",{children:[e.jsx("h3",{className:"font-medium text-gray-900",children:"Supplier Performance Report"}),e.jsx("p",{className:"text-xs text-gray-500 mt-0.5",children:"Ratings, lead times, and delivery metrics"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsxs(A,{variant:"primary",onClick:()=>a("Supplier Performance"),children:[e.jsx(P,{size:16}),"Export CSV"]}),e.jsx(H,{onClick:()=>r("supplier"),children:t.includes("supplier")?e.jsx(R,{size:20}):e.jsx(w,{size:20})})]})]}),t.includes("supplier")&&e.jsx("div",{className:"p-5",children:e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(S,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Supplier ID"}),e.jsx("th",{children:"Supplier Name"}),e.jsx("th",{className:"text-right",children:"Rating"}),e.jsx("th",{children:"Lead Time"}),e.jsx("th",{className:"text-right",children:"Total Orders"}),e.jsx("th",{className:"text-right",children:"On-Time %"})]})}),e.jsx("tbody",{children:h.map(o=>e.jsxs("tr",{children:[e.jsx("td",{className:"font-mono",children:o.id}),e.jsx("td",{children:o.name}),e.jsxs("td",{className:"text-right font-medium",children:[o.rating,"/5.0"]}),e.jsx("td",{children:o.leadTime}),e.jsx("td",{className:"text-right",children:o.orders}),e.jsxs("td",{className:"text-right font-medium",children:[o.onTime,"%"]})]},o.id))})]})})})]})]}),Kr=({transactions:t,lowStockItems:r})=>e.jsxs(Y,{columns:{default:1,lg:2},gap:"1.5rem",children:[e.jsxs(k,{padding:"0",children:[e.jsx($,{children:e.jsx("h3",{className:"font-medium text-gray-900",children:"Recent Transactions"})}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(S,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"Transaction ID"}),e.jsx("th",{children:"Customer"}),e.jsx("th",{children:"Amount"}),e.jsx("th",{children:"Status"})]})}),e.jsx("tbody",{children:t.map(a=>e.jsxs("tr",{children:[e.jsx("td",{children:a.id}),e.jsx("td",{children:a.customer}),e.jsx("td",{className:"font-medium",children:a.amount}),e.jsx("td",{children:e.jsx(Ae,{status:a.status,children:a.status})})]},a.id))})]})})]}),e.jsxs(k,{padding:"0",children:[e.jsx($,{children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx(fe,{size:18,className:"text-orange-500"}),e.jsx("h3",{className:"font-medium text-gray-900",children:"Low Stock Alerts"})]})}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs(S,{children:[e.jsx("thead",{children:e.jsxs("tr",{children:[e.jsx("th",{children:"SKU"}),e.jsx("th",{children:"Product"}),e.jsx("th",{children:"Stock"}),e.jsx("th",{children:"Warehouse"})]})}),e.jsx("tbody",{children:r.map(a=>e.jsxs("tr",{children:[e.jsx("td",{className:"font-mono",children:a.sku}),e.jsx("td",{children:a.name}),e.jsx("td",{children:e.jsxs("span",{className:"font-medium text-orange-600",children:[a.stock,"/",a.min]})}),e.jsx("td",{children:a.warehouse})]},a.sku))})]})})]})]}),qr=()=>{const[t,r]=m.useState(["sales"]),a=f=>{let p="",g="";switch(f){case"Sales Summary":g="sales_summary_report.csv",p=`data:text/csv;charset=utf-8,Month,Revenue,Orders
January,$85000,120
February,$92000,145
March,$78000,132
April,$105000,168
May,$88000,151
June,$97000,189
`;break;case"Inventory Report":g="inventory_report.csv",p=`data:text/csv;charset=utf-8,SKU,Product Name,Stock Level,Warehouse,Status
HW-1001,Cordless Drill Professional,145,WH-A,In Stock
HW-1002,Hammer Set 5-Piece,45,WH-B,Low Stock
HW-1003,Screwdriver Kit Precision,234,WH-A,In Stock
HW-1004,Safety Goggles UV Protection,12,WH-C,Low Stock
HW-1005,Industrial Bolts M12 (500pk),0,WH-A,Out of Stock
HW-1006,Wire Stripper Multi-gauge,178,WH-B,In Stock
HW-1007,Pipe Wrench Heavy Duty 18in,89,WH-A,In Stock
HW-1008,Circular Saw 1500W,8,WH-C,Low Stock
`;break;case"Financial Report":g="financial_report.csv",p=`data:text/csv;charset=utf-8,Month,Revenue,Expenses,Profit
January,$85000,$52000,$33000
February,$92000,$55000,$37000
March,$78000,$48000,$30000
April,$105000,$62000,$43000
May,$88000,$51000,$37000
June,$97000,$54000,$43000
`;break;case"Supplier Performance":g="supplier_performance_report.csv",p=`data:text/csv;charset=utf-8,Supplier ID,Supplier Name,Rating,Lead Time,Total Orders,On-Time Delivery %
SUP-001,Global Hardware Distributors,4.8,5-7 days,245,96%
SUP-002,ProTools Supply Co,4.6,3-5 days,189,94%
SUP-003,Industrial Fasteners Ltd,4.9,7-10 days,412,98%
SUP-004,ElectroPro Wholesale,4.4,4-6 days,156,91%
SUP-005,Safety First Equipment,4.2,10-14 days,78,88%
`;break;default:return}const _=encodeURI(p),N=document.createElement("a");N.setAttribute("href",_),N.setAttribute("download",g),document.body.appendChild(N),N.click(),document.body.removeChild(N)},i=f=>{r(p=>p.includes(f)?p.filter(g=>g!==f):[...p,f])},n=[{id:"revenue",label:"Total Revenue",value:"$124,580",change:"+12.5%",trend:"up",icon:q},{id:"orders",label:"Orders Today",value:"142",change:"+8.2%",trend:"up",icon:he},{id:"stock",label:"Low Stock Items",value:"23",change:"-5",trend:"down",icon:fe},{id:"profit",label:"Net Profit",value:"$42,180",change:"+15.3%",trend:"up",icon:G}],l=[{id:"jan",month:"Jan",revenue:45e3,orders:120},{id:"feb",month:"Feb",revenue:52e3,orders:145},{id:"mar",month:"Mar",revenue:48e3,orders:132},{id:"apr",month:"Apr",revenue:61e3,orders:168},{id:"may",month:"May",revenue:55e3,orders:151},{id:"jun",month:"Jun",revenue:68e3,orders:189}],h=[{id:"TXN-001",customer:"ABC Hardware Ltd",amount:"$1,245.00",status:"completed",time:"10:32 AM"},{id:"TXN-002",customer:"BuildPro Supplies",amount:"$3,890.50",status:"completed",time:"10:18 AM"},{id:"TXN-003",customer:"Home Depot Center",amount:"$856.00",status:"pending",time:"09:45 AM"},{id:"TXN-004",customer:"Tech Tools Inc",amount:"$2,120.75",status:"completed",time:"09:22 AM"},{id:"TXN-005",customer:"Construction Co",amount:"$4,567.20",status:"completed",time:"08:55 AM"}],o=[{sku:"HW-1245",name:'Stainless Steel Screws 2"',stock:45,min:100,warehouse:"WH-A"},{sku:"HW-1246",name:'Galvanized Nails 3"',stock:12,min:50,warehouse:"WH-B"},{sku:"HW-1247",name:"Copper Pipe 15mm",stock:15,min:40,warehouse:"WH-A"},{sku:"HW-1248",name:"Electrical Wire 2.5mm",stock:8,min:25,warehouse:"WH-C"}],u=[{sku:"HW-1001",name:"Cordless Drill Professional",stock:145,warehouse:"WH-A",status:"In Stock"},{sku:"HW-1002",name:"Hammer Set 5-Piece",stock:45,warehouse:"WH-B",status:"Low Stock"},{sku:"HW-1003",name:"Screwdriver Kit Precision",stock:234,warehouse:"WH-A",status:"In Stock"},{sku:"HW-1004",name:"Safety Goggles UV Protection",stock:12,warehouse:"WH-C",status:"Low Stock"},{sku:"HW-1005",name:"Industrial Bolts M12 (500pk)",stock:0,warehouse:"WH-A",status:"Out of Stock"}],d=[{id:1,month:"January",revenue:85e3,expenses:52e3,profit:33e3},{id:2,month:"February",revenue:92e3,expenses:55e3,profit:37e3},{id:3,month:"March",revenue:78e3,expenses:48e3,profit:3e4},{id:4,month:"April",revenue:105e3,expenses:62e3,profit:43e3}],b=[{id:"SUP-001",name:"Global Hardware Distributors",rating:4.8,leadTime:"5-7 days",orders:245,onTime:96},{id:"SUP-002",name:"ProTools Supply Co",rating:4.6,leadTime:"3-5 days",orders:189,onTime:94},{id:"SUP-003",name:"Industrial Fasteners Ltd",rating:4.9,leadTime:"7-10 days",orders:412,onTime:98}];return e.jsxs(Or,{children:[e.jsx(Mr,{data:n}),e.jsx(Br,{data:l}),e.jsx(Vr,{expandedReports:t,toggleReport:i,onGenerateReport:a,salesData:l,inventoryData:u,financialData:d,supplierData:b}),e.jsx(Kr,{transactions:h,lowStockItems:o})]})};function Jr(){return e.jsxs("div",{className:"relative flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40",children:[e.jsx("div",{className:"absolute h-24 w-24 rounded-full border border-emerald-200/60 bg-white/60 blur-sm sm:h-28 sm:w-28"}),e.jsx("div",{className:"absolute inset-0 rounded-full bg-[radial-gradient(circle,_rgba(34,197,94,0.2),_transparent_60%)]"}),e.jsx("div",{className:"absolute bottom-7 h-3 w-20 rounded-full bg-slate-900/15 blur-md sm:w-24"}),e.jsx("div",{className:"absolute left-6 top-8 animate-[hammer-spark_1.5s_ease-in-out_infinite] text-amber-400",children:e.jsx(Q,{size:16})}),e.jsx("div",{className:"absolute right-7 top-11 animate-[hammer-spark_1.5s_ease-in-out_0.25s_infinite] text-red-400",children:e.jsx(Q,{size:14})}),e.jsxs("div",{className:"relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28",children:[e.jsx("div",{className:"absolute bottom-3 h-4 w-16 rounded-full bg-slate-700/80"}),e.jsx("div",{className:"absolute bottom-8 h-12 w-3 rounded-full bg-[linear-gradient(180deg,#e7d3a5_0%,#b08959_100%)]"}),e.jsx("div",{className:"absolute bottom-16 left-1/2 h-12 w-12 -translate-x-1/2 origin-[60%_80%] animate-[hammer-swing_1.5s_cubic-bezier(0.4,0,0.2,1)_infinite] rounded-2xl bg-[linear-gradient(145deg,#f8fafc_0%,#94a3b8_100%)] shadow-[0_10px_24px_rgba(15,23,42,0.18)]",children:e.jsx(Je,{className:"absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-700",size:22})})]})]})}function Gr(){return e.jsxs("div",{className:"relative flex flex-col items-center animate-[loading-fade_500ms_ease-out]",children:[e.jsx("div",{className:"absolute -left-10 top-2 h-24 w-24 rounded-full bg-emerald-200/40 blur-3xl sm:-left-12 sm:h-28 sm:w-28"}),e.jsx("div",{className:"absolute -right-10 bottom-8 h-24 w-24 rounded-full bg-red-200/35 blur-3xl sm:-right-12 sm:h-28 sm:w-28"}),e.jsx(Jr,{}),e.jsx("div",{className:"mt-3 text-xs font-semibold uppercase tracking-[0.24em] text-slate-600 animate-pulse sm:text-sm sm:tracking-[0.28em]",children:"Loading"}),e.jsx("div",{className:"mt-3 h-1.5 w-24 overflow-hidden rounded-full bg-slate-300/70 sm:w-28",children:e.jsx("div",{className:"h-full w-1/2 animate-[loading-line_1.1s_ease-in-out_infinite] rounded-full bg-[linear-gradient(90deg,#166534_0%,#22c55e_50%,#dc2626_100%)]"})})]})}function He(){const{isAuthenticated:t,user:r}=O(),a=J(),[i]=Ge();if(!t||!r)return e.jsx(D,{to:"/login",replace:!0});const n=Ne[r.staff_type],l=_e[r.staff_type];if(!n||!l)return e.jsx(D,{to:"/login",replace:!0});const h=i.get("to")||l,o=n.includes(h)?h:l;return m.useEffect(()=>{const u=window.setTimeout(()=>{a(o,{replace:!0,state:{fromLoading:!0}})},1600);return()=>window.clearTimeout(u)},[a,o]),e.jsx("div",{className:"flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.2),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(239,68,68,0.16),_transparent_26%),linear-gradient(135deg,_#f4fbf3_0%,_#fffaf6_100%)] px-4 sm:px-6",children:e.jsx(Gr,{})})}const Xr=m.lazy(()=>v(()=>import("./POSPage-DN_jWZxA.js"),__vite__mapDeps([0,1,2,3,4,5,6]))),Yr=m.lazy(()=>v(()=>import("./InventoryPage-DAFatjB3.js"),__vite__mapDeps([7,1,2,3,8,6,4,5]))),Qr=m.lazy(()=>v(()=>import("./SupplierPage-D1wdx9U7.js"),__vite__mapDeps([9,1,2,3,6,4,5]))),Zr=m.lazy(()=>v(()=>import("./FinancePage-C3B0cn8y.js"),__vite__mapDeps([10,1,2,3,4,5,6]))),et=m.lazy(()=>v(()=>import("./UserManagementPage-sD0Lw_nD.js"),__vite__mapDeps([11,1,2,3,6,4,5]))),rt=m.lazy(()=>v(()=>import("./TransactionHistory-DOvGoyFL.js"),__vite__mapDeps([12,1,2,3,8,6,4,5]))),tt=m.lazy(()=>v(()=>import("./LoginScreen-B0GY2u5l.js"),__vite__mapDeps([13,1,2,3,6,4,5]))),st=m.lazy(()=>v(()=>import("./ProfileScreen-lI9bFEME.js"),__vite__mapDeps([14,1,2,3,6,4,5])));function at(){return e.jsx(m.Suspense,{fallback:e.jsx(He,{}),children:e.jsx(pe,{})})}function ot(){return e.jsx(_r,{children:e.jsx(at,{})})}const nt=Xe([{Component:ot,children:[{path:"/login",Component:tt},{path:"/loading",Component:He},{path:"/",Component:Wr,children:[{index:!0,Component:qr},{path:"pos",Component:Xr},{path:"transactions",Component:rt},{path:"inventory",Component:Yr},{path:"suppliers",Component:Qr},{path:"finance",Component:Zr},{path:"users",Component:et},{path:"profile",Component:st}]}]}]),it=({...t})=>{const{theme:r="system"}=ir();return e.jsx(lr,{theme:r,className:"toaster group",style:{"--normal-bg":"var(--popover)","--normal-text":"var(--popover-foreground)","--normal-border":"var(--border)"},...t})};function lt(){return e.jsx(Ye,{store:wr,children:e.jsxs(Qe,{theme:s,children:[e.jsx(Ze,{router:nt}),e.jsx(it,{position:"top-right",richColors:!0})]})})}er.createRoot(document.getElementById("root")).render(e.jsx(lt,{}));export{A as B,k as C,Y as G,zt as I,Gr as L,Or as P,Tt as S,Rt as a,wt as b,$t as c,B as d,jt as e,O as f,F as g,U as h,gt as i,ur as j,dr as k,yt as l,It as m,H as n,_t as o,kt as p,_e as q,vt as r,kr as s,s as t,Pt as u};
