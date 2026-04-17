import{j as e,a8 as _,aj as O,k as F,Q as P,X as A,a1 as R,a2 as G,ak as T,ag as D,al as L,am as W,an as q,x as B,a as x,s as u,W as X}from"./vendor-framework-JnprWJmo.js";import{u as H,a as K,s as I,g as Q,t as r}from"./index-CW7oDhlW.js";import{aw as M}from"./vendor-Be75pfRI.js";import"./vendor-utils-CWWlVvOE.js";import"./vendor-supabase--gcI5xhJ.js";import"./vendor-viz-D-y5ilij.js";function V({stats:s}){return e.jsxs("div",{className:"grid gap-6 sm:grid-cols-3",children:[e.jsxs("div",{className:"group relative overflow-hidden rounded-[2rem] border border-emerald-100 bg-emerald-50/50 p-6 transition-all hover:bg-white hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-900/5",children:[e.jsx("p",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600/60",children:"Total Staff"}),e.jsx("p",{className:"mt-2 text-4xl font-black text-slate-900",children:s.total}),e.jsx("div",{className:"absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-emerald-100/50 opacity-0 group-hover:opacity-100 transition-opacity"})]}),e.jsxs("div",{className:"group relative overflow-hidden rounded-[2rem] border border-sky-100 bg-sky-50/50 p-6 transition-all hover:bg-white hover:border-sky-400 hover:shadow-xl hover:shadow-sky-900/5",children:[e.jsx("p",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-sky-600/60",children:"Active Sessions"}),e.jsx("p",{className:"mt-2 text-4xl font-black text-slate-900",children:s.active}),e.jsx("div",{className:"absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-sky-100/50 opacity-0 group-hover:opacity-100 transition-opacity"})]}),e.jsxs("div",{className:"group relative overflow-hidden rounded-[2rem] border border-amber-100 bg-amber-50/50 p-6 transition-all hover:bg-white hover:border-amber-400 hover:shadow-xl hover:shadow-amber-900/5",children:[e.jsx("p",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-amber-600/60",children:"Currently Inactive"}),e.jsx("p",{className:"mt-2 text-4xl font-black text-slate-900",children:s.inactive}),e.jsx("div",{className:"absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-amber-100/50 opacity-0 group-hover:opacity-100 transition-opacity"})]})]})}function Y({users:s,isLoading:l,onEdit:o,onStatusToggle:a,onDelete:m}){return e.jsxs("div",{className:"overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm transition-all hover:border-blue-400",children:[e.jsxs("div",{className:"border-b border-slate-100 p-8 bg-slate-50/30",children:[e.jsx("h2",{className:"text-xl font-black text-slate-900 uppercase tracking-tight",children:"Staff Directory"}),e.jsx("p",{className:"text-sm font-medium text-slate-500",children:"Search and manage system access for all personnel."})]}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"min-w-full",children:[e.jsx("thead",{className:"bg-slate-50",children:e.jsxs("tr",{className:"text-left border-b border-slate-100",children:[e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Identity"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Email"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Phone"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Role"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Status"}),e.jsx("th",{className:"px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400",children:"Actions"})]})}),e.jsx("tbody",{className:"divide-y divide-slate-100",children:l?e.jsx("tr",{children:e.jsx("td",{colSpan:6,className:"px-8 py-20 text-center",children:e.jsxs("div",{className:"flex flex-col items-center gap-3",children:[e.jsx("div",{className:"h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600"}),e.jsx("span",{className:"text-sm font-bold text-slate-400 uppercase tracking-widest",children:"Fetching Staff..."})]})})}):s.length===0?e.jsx("tr",{children:e.jsx("td",{colSpan:6,className:"px-8 py-20 text-center text-sm font-bold text-slate-400 uppercase tracking-widest",children:"No personnel found in directory."})}):s.map(t=>{const d=t.status==="Active";return e.jsxs("tr",{className:"group transition-colors hover:bg-slate-50/50",children:[e.jsxs("td",{className:"px-8 py-5",children:[e.jsx("div",{className:"font-black text-slate-900 group-hover:text-blue-600 transition-colors",children:t.name}),e.jsx("div",{className:"font-mono text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-0.5",children:t.id})]}),e.jsx("td",{className:"px-8 py-5 text-sm font-bold text-slate-600",children:t.email}),e.jsx("td",{className:"px-8 py-5 text-sm font-bold text-slate-600",children:t.phone||"-"}),e.jsx("td",{className:"px-8 py-5",children:e.jsx("span",{className:"inline-flex rounded-xl bg-slate-100 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-slate-700",children:t.role})}),e.jsx("td",{className:"px-8 py-5",children:e.jsx("span",{className:`inline-flex rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${d?"bg-emerald-50 text-emerald-600 border border-emerald-100":"bg-slate-100 text-slate-400 border border-slate-200"}`,children:t.status})}),e.jsx("td",{className:"px-8 py-5",children:e.jsxs("div",{className:"flex gap-2",children:[e.jsx("button",{onClick:()=>o(t),className:"flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 transition-all hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 active:scale-95",children:e.jsx(_,{size:18})}),e.jsx("button",{onClick:()=>a(t),className:`flex h-10 w-10 items-center justify-center rounded-2xl transition-all active:scale-95 ${d?"bg-slate-100 text-slate-400 hover:bg-amber-50 hover:text-amber-600":"bg-emerald-600 text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700"}`,children:d?e.jsx(O,{size:18}):e.jsx(F,{size:18})}),e.jsx("button",{onClick:()=>m(t),className:"flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-400 transition-all hover:bg-rose-600 hover:text-white shadow-sm hover:shadow-rose-200 active:scale-95",children:e.jsx(P,{size:18})})]})})]},t.id)})})]})})]})}function J({isOpen:s,isEditing:l,formValues:o,errors:a,isSaving:m,onClose:t,onFieldChange:d,onSubmit:h}){return s?e.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-[4px] p-4",children:e.jsxs("div",{className:"relative w-full max-w-xl overflow-hidden rounded-[2.5rem] border border-white/60 bg-white shadow-2xl",children:[e.jsxs("div",{className:"flex items-center justify-between border-b border-slate-100 px-8 py-6",children:[e.jsxs("div",{children:[e.jsx("h2",{className:"text-xl font-black text-slate-900",children:l?"Modify Personnel":"Onboard New Staff"}),e.jsx("p",{className:"mt-0.5 text-sm font-medium text-slate-500",children:l?"Update credentials and access levels.":"Provision a new secure account."})]}),e.jsx("button",{onClick:t,className:"rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600",children:e.jsx(A,{size:20})})]}),e.jsxs("form",{onSubmit:h,className:"p-8 space-y-6",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsx("div",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1",children:"Full Identity"}),e.jsxs("div",{className:"relative",children:[e.jsx(R,{className:"absolute left-4 top-1/2 -translate-y-1/2 text-slate-400",size:18}),e.jsx("input",{value:o.name,onChange:i=>d("name",i.target.value),placeholder:"Enter full name...",className:`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${a.name?"border-rose-200 bg-rose-50 focus:border-rose-400":"border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white"}`})]}),a.name&&e.jsx("p",{className:"px-1 text-[11px] font-bold text-rose-500",children:a.name})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-6",children:[e.jsxs("div",{className:"space-y-2",children:[e.jsx("div",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1",children:"Phone Number"}),e.jsxs("div",{className:"relative",children:[e.jsx(G,{className:"absolute left-4 top-1/2 -translate-y-1/2 text-slate-400",size:18}),e.jsx("input",{value:o.phone,onChange:i=>d("phone",i.target.value),placeholder:"09...",className:`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${a.phone?"border-rose-200 bg-rose-50 focus:border-rose-400":"border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white"}`})]}),a.phone&&e.jsx("p",{className:"px-1 text-[11px] font-bold text-rose-500",children:a.phone})]}),e.jsxs("div",{className:"space-y-2",children:[e.jsx("div",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1",children:"Clearance Level"}),e.jsxs("div",{className:"relative",children:[e.jsx(T,{className:"absolute left-4 top-1/2 -translate-y-1/2 text-slate-400",size:18}),e.jsxs("select",{value:o.role,onChange:i=>d("role",i.target.value),className:`w-full appearance-none rounded-2xl border py-4 pl-12 pr-10 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${a.role?"border-rose-200 bg-rose-50 focus:border-rose-400":"border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white"}`,children:[e.jsx("option",{value:"Cashier",children:"Cashier"}),e.jsx("option",{value:"Inventory Manager",children:"Inventory Manager"})]})]}),a.role&&e.jsx("p",{className:"px-1 text-[11px] font-bold text-rose-500",children:a.role})]})]}),e.jsxs("div",{className:"space-y-2",children:[e.jsx("div",{className:"text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1",children:"Digital Address"}),e.jsxs("div",{className:"relative",children:[e.jsx(D,{className:"absolute left-4 top-1/2 -translate-y-1/2 text-slate-400",size:18}),e.jsx("input",{type:"email",value:o.email,onChange:i=>d("email",i.target.value),placeholder:"name@company.com",className:`w-full rounded-2xl border py-4 pl-12 pr-4 text-sm font-bold outline-none transition-all focus:ring-8 focus:ring-blue-400/5 ${a.email?"border-rose-200 bg-rose-50 focus:border-rose-400":"border-slate-100 bg-slate-50/50 focus:border-blue-400 focus:bg-white"}`})]}),a.email&&e.jsx("p",{className:"px-1 text-[11px] font-bold text-rose-500",children:a.email})]}),e.jsxs("div",{className:"flex items-center justify-end gap-4 pt-6",children:[e.jsx("button",{type:"button",onClick:t,className:"rounded-2xl border border-slate-200 px-8 py-4 text-sm font-bold text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors",children:"Cancel"}),e.jsxs("button",{type:"submit",disabled:m,className:"inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-10 py-4 text-sm font-black text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 hover:shadow-blue-300 disabled:opacity-50 disabled:cursor-not-allowed",children:[m?e.jsx(L,{size:20,className:"animate-spin"}):null,l?"Update Personnel":"Dispatch Account"]})]})]})]})}):null}function Z({credentials:s,onClose:l}){return s?e.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-4",children:e.jsxs("div",{className:"relative w-full max-w-xl overflow-hidden rounded-[2.5rem] border border-white/60 bg-white shadow-2xl",children:[e.jsxs("div",{className:"flex items-center justify-between border-b border-slate-100 px-8 py-6",children:[e.jsxs("div",{children:[e.jsx("h2",{className:"text-xl font-black text-slate-900 uppercase tracking-tight",children:"Access Credentials"}),e.jsx("p",{className:"mt-0.5 text-sm font-medium text-slate-500",children:"Provisioning success. Please secure these details."})]}),e.jsx("button",{onClick:l,className:"rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600",children:e.jsx(A,{size:20})})]}),e.jsxs("div",{className:"p-8 space-y-6",children:[e.jsxs("div",{className:"rounded-[2rem] border-2 border-emerald-100 bg-emerald-50 px-6 py-5 flex items-center gap-4",children:[e.jsx("div",{className:"flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-emerald-600 text-white shadow-lg shadow-emerald-200",children:e.jsx(T,{size:24})}),e.jsxs("div",{children:[e.jsx("div",{className:"text-base font-black text-emerald-900",children:s.name}),e.jsx("div",{className:"text-[10px] font-black uppercase tracking-widest text-emerald-600/60",children:s.role})]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-4",children:[e.jsxs("div",{className:"rounded-[1.5rem] border border-slate-100 bg-slate-50/50 p-5 space-y-1",children:[e.jsxs("div",{className:"flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400",children:[e.jsx(W,{size:12}),"Staff ID"]}),e.jsx("div",{className:"text-sm font-black text-slate-900",children:s.staffId})]}),e.jsxs("div",{className:"rounded-[1.5rem] border border-slate-100 bg-slate-50/50 p-5 space-y-1",children:[e.jsxs("div",{className:"flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400",children:[e.jsx(q,{size:12}),"Temp Pass"]}),e.jsx("div",{className:"font-mono text-sm font-black text-blue-600",children:s.password})]})]}),e.jsxs("div",{className:"rounded-[1.5rem] border border-slate-100 bg-white p-5 space-y-1",children:[e.jsxs("div",{className:"flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400",children:[e.jsx(D,{size:12}),"Corporate Email"]}),e.jsx("div",{className:"text-sm font-black text-slate-900",children:s.email})]}),e.jsx("div",{className:`p-4 rounded-2xl text-center text-[11px] font-black uppercase tracking-widest ${s.emailSent?"bg-emerald-50 text-emerald-600":"bg-amber-50 text-amber-600"}`,children:s.emailSent?"Welcome email dispatched":"Awaiting manual notification"}),e.jsx("button",{onClick:l,className:"w-full rounded-[1.5rem] bg-slate-900 py-4 text-sm font-black text-white shadow-xl shadow-slate-200 transition-all hover:bg-slate-800",children:"Acknowledge & Close"})]})]})}):null}function ee({target:s,onConfirm:l,onCancel:o}){return s?e.jsx("div",{className:"fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 backdrop-blur-[2px] p-4",children:e.jsxs("div",{className:"relative w-full max-w-md overflow-hidden rounded-[2.5rem] border border-white/60 bg-white shadow-2xl",children:[e.jsxs("div",{className:"flex items-center justify-between border-b border-slate-100 px-8 py-6",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600",children:e.jsx(P,{size:20})}),e.jsxs("div",{children:[e.jsx("h2",{className:"text-xl font-black text-slate-900 uppercase tracking-tight",children:"Revoke Access"}),e.jsx("p",{className:"mt-0.5 text-sm font-medium text-slate-500",children:"De-provisioning sequence."})]})]}),e.jsx("button",{onClick:o,className:"rounded-2xl border border-slate-100 p-2 text-slate-400 hover:bg-slate-50 hover:text-slate-600",children:e.jsx(A,{size:20})})]}),e.jsxs("div",{className:"p-8 space-y-6",children:[e.jsxs("div",{className:"rounded-[1.5rem] bg-rose-50 p-6 flex items-start gap-4",children:[e.jsx("div",{className:"mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600",children:e.jsx(B,{size:14})}),e.jsxs("div",{className:"text-sm font-bold text-rose-900 leading-relaxed",children:["You are about to permanently delete ",e.jsx("span",{className:"font-black underline",children:s.name}),". This will revoke all system credentials and cannot be undone."]})]}),e.jsxs("div",{className:"rounded-[1.5rem] border border-slate-100 bg-slate-50 p-5",children:[e.jsx("div",{className:"text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1",children:"Target Personnel ID"}),e.jsx("div",{className:"font-mono text-sm font-black text-slate-900",children:s.id})]}),e.jsxs("div",{className:"flex gap-4",children:[e.jsx("button",{onClick:o,className:"flex-1 rounded-[1.5rem] border border-slate-200 py-4 text-sm font-bold text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors",children:"Abort"}),e.jsx("button",{onClick:l,className:"flex-[1.5] rounded-[1.5rem] bg-rose-600 py-4 text-sm font-black text-white shadow-lg shadow-rose-200 hover:bg-rose-700 transition-all active:scale-95",children:"Confirm Deletion"})]})]})]})}):null}function se(){const s=H(),{users:l}=K(n=>n.users),[o,a]=x.useState(!1),[m,t]=x.useState(!1),[d,h]=x.useState(!1),[i,f]=x.useState(null),[w,N]=x.useState(null),[y,g]=x.useState({name:"",phone:"",email:"",role:"Cashier"}),[k,C]=x.useState({}),[S,z]=x.useState(null),$=x.useMemo(()=>{const n=l.filter(b=>b.status==="Active").length;return{total:l.length,active:n,inactive:l.length-n}},[l]),U=async()=>{a(!0);const[{data:n},{data:b}]=await Promise.all([I.from("staff_directory").select("*").neq("staff_type","admin"),I.from("staff_information").select("*")]);if(n&&b){const v=n.map(j=>{const c=b.find(E=>E.staff_id===j.staff_id);return{id:j.staff_id,name:`${(c==null?void 0:c.firstname)||""} ${(c==null?void 0:c.lastname)||""}`.trim(),email:j.email,phone:c!=null&&c.phone_number?String(c.phone_number):"",role:j.staff_type==="inventory_manager"?"Inventory Manager":"Cashier",status:j.status==="active"?"Active":"Inactive"}});s(Q(v))}a(!1)};return x.useEffect(()=>{U()},[]),{users:l,stats:$,isLoading:o,isSaving:m,isModalOpen:d,setIsModalOpen:h,isEditing:!!i,editingUserId:i,setEditingUserId:f,deleteTarget:w,setDeleteTarget:N,formValues:y,setFormValues:g,errors:k,generatedCredentials:S,setGeneratedCredentials:z,handleFieldChange:(n,b)=>{g(v=>({...v,[n]:b})),C(v=>({...v,[n]:void 0}))},handleSubmit:async n=>{n.preventDefault(),t(!0),M.info("User operations refactored (Mock for now)"),t(!1),h(!1)},onStatusToggle:n=>M.info(`Toggling status for ${n.name}`)}}const te=u.div`
  display: flex;
  height: 100%;
  flex-direction: column;
  background-color: ${r.colors.gray[50]};
  padding: 2rem 1.5rem;
  gap: 2rem;
  
  @media (min-width: 768px) {
    padding: 2.5rem 2rem;
  }
`,ae=u.section`
  border-radius: 2.5rem;
  border: 1px solid ${r.colors.gray[200]};
  background-color: ${r.colors.glassBackground};
  padding: 2rem;
  box-shadow: ${r.shadows.sm};
  backdrop-filter: blur(12px);
`,le=u.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  
  @media (min-width: 1024px) {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
  }
`,re=u.div`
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
      border-radius: ${r.borderRadius.full};
      background-color: ${r.colors.blue[600]};
      animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
    }
    
    .text {
      font-size: 0.625rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.3em;
      color: ${r.colors.blue[600]};
    }
  }
  
  h1 {
    font-size: 1.875rem;
    font-weight: 900;
    color: ${r.colors.gray[900]};
    letter-spacing: -0.025em;
  }
  
  p {
    max-width: 36rem;
    font-size: 0.875rem;
    font-weight: ${r.typography.fontWeight.medium};
    color: ${r.colors.gray[500]};
  }
  
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: .5; }
  }
`,ne=u.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  overflow: hidden;
  border-radius: 1rem;
  background-color: ${r.colors.blue[600]};
  padding: 1rem 2rem;
  font-size: 0.875rem;
  font-weight: 900;
  color: ${r.colors.white};
  box-shadow: 0 10px 15px -3px ${r.colors.blue[600]}33;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  
  &:hover {
    background-color: ${r.colors.blue[700]};
    box-shadow: 0 20px 25px -5px ${r.colors.blue[600]}4d;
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
    background-color: ${r.colors.white}33;
    transition: width 0.3s ease;
  }
  
  &:hover .line {
    width: 100%;
  }
`,oe=u.div`
  margin-top: 2.5rem;
`;function be(){const{users:s,stats:l,isLoading:o,isSaving:a,isModalOpen:m,setIsModalOpen:t,isEditing:d,setEditingUserId:h,deleteTarget:i,setDeleteTarget:f,formValues:w,setFormValues:N,errors:y,generatedCredentials:g,setGeneratedCredentials:k,handleFieldChange:C,handleSubmit:S,onStatusToggle:z}=se(),$=()=>{h(null),N({name:"",phone:"",email:"",role:"Cashier"}),t(!0)},U=p=>{h(p.id),N({name:p.name,phone:p.phone,email:p.email,role:p.role}),t(!0)};return e.jsxs(te,{children:[e.jsxs(ae,{children:[e.jsxs(le,{children:[e.jsxs(re,{children:[e.jsxs("div",{className:"badge",children:[e.jsx("div",{className:"dot"}),e.jsx("span",{className:"text",children:"Administrative Console"})]}),e.jsx("h1",{children:"Personnel Governance"}),e.jsx("p",{children:" Manage team access, provision credentials, and monitor staff status across the enterprise."})]}),e.jsxs(ne,{onClick:$,children:[e.jsx(X,{size:18}),"Onboard Personnel",e.jsx("div",{className:"line"})]})]}),e.jsx(oe,{children:e.jsx(V,{stats:l})})]}),e.jsx(Y,{users:s,isLoading:o,onEdit:U,onStatusToggle:z,onDelete:p=>f(p)}),e.jsx(J,{isOpen:m,isEditing:d,formValues:w,errors:y,isSaving:a,onClose:()=>t(!1),onFieldChange:C,onSubmit:S}),g&&e.jsx(Z,{credentials:g,onClose:()=>k(null)}),i&&e.jsx(ee,{target:i,onConfirm:()=>{f(null)},onCancel:()=>f(null)})]})}export{be as default};
