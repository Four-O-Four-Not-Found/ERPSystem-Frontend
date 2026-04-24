import React from "react";
import * as Popover from "@radix-ui/react-popover";
import { Bell, CheckCheck, Inbox, Truck, ShoppingBag, CreditCard, AlertCircle, Package } from "lucide-react";
import {
    Notification,
    useGetNotificationsQuery,
    useMarkAsReadMutation,
    useMarkAllAsReadMutation,
} from "../api/notificationApi";
import { useNavigate } from "react-router";
import { formatDistanceToNow } from "date-fns";
import * as B from "../../../core/styles/BaseComponents.styles";

const NotificationPopover = () => {
    const { data: notifications = [], isLoading } = useGetNotificationsQuery();
    const [markAsRead] = useMarkAsReadMutation();
    const [markAllAsRead] = useMarkAllAsReadMutation();
    const navigate = useNavigate();

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const resolveNotificationRoute = (notification: Notification) => {
        const directLink = notification.link_to?.trim();

        if (directLink) {
            if (directLink.startsWith("/")) {
                return directLink;
            }

            return directLink.startsWith("admin") ? `/${directLink}` : `/admin/${directLink}`;
        }

        const normalizedType = notification.type.toLowerCase();
        const normalizedMessage = notification.message.toLowerCase();

        if (normalizedType.startsWith("restockrequest_") || normalizedMessage.includes("restock")) {
            return "/admin/inventory?tab=warehouses&subtab=request_orders";
        }

        if (
            normalizedType.startsWith("purchaseorder_") ||
            normalizedMessage.includes("purchase order") ||
            normalizedMessage.includes("supplier")
        ) {
            return "/admin/suppliers?tab=kanban";
        }

        if (
            normalizedType.startsWith("delivery_") ||
            normalizedMessage.includes("delivery") ||
            normalizedMessage.includes("dispatch")
        ) {
            return "/pending-deliveries";
        }

        if (
            normalizedType.includes("expenserequest") ||
            normalizedType.includes("expense_request") ||
            (normalizedMessage.includes("expense") && normalizedMessage.includes("request")) ||
            normalizedMessage.includes("funding request")
        ) {
            return "/admin/finance?tab=requests";
        }

        if (
            normalizedType.startsWith("transaction_") ||
            normalizedType.includes("expense") ||
            normalizedType.includes("ledger") ||
            normalizedMessage.includes("transaction") ||
            normalizedMessage.includes("expense") ||
            normalizedMessage.includes("ledger") ||
            normalizedMessage.includes("payment")
        ) {
            return "/admin/finance?tab=expenses";
        }

        if (
            normalizedType.includes("user") ||
            normalizedMessage.includes("user") ||
            normalizedMessage.includes("staff")
        ) {
            return "/admin/users";
        }

        if (normalizedType.includes("setting") || normalizedMessage.includes("setting")) {
            return "/admin/settings";
        }

        return "/admin";
    };

    const handleNotificationClick = async (n: Notification) => {
        if (!n.is_read) {
            await markAsRead(n.id);
        }

        navigate(resolveNotificationRoute(n));
    };

    const getIcon = (type: string) => {
        if (type.startsWith("RestockRequest_")) return <ShoppingBag className="w-4 h-4 text-orange-500" />;
        if (type.startsWith("PurchaseOrder_")) return <Package className="w-4 h-4 text-blue-500" />;
        if (type.startsWith("Delivery_")) return <Truck className="w-4 h-4 text-green-500" />;
        if (type.startsWith("Transaction_")) return <CreditCard className="w-4 h-4 text-purple-500" />;
        return <AlertCircle className="w-4 h-4 text-slate-500" />;
    };

    return (
        <Popover.Root>
            <Popover.Trigger asChild>
                <button className="relative p-2 rounded-xl hover:bg-slate-100 transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-primary/20">
                    <Bell className={`w-5 h-5 text-slate-600 group-hover:text-primary transition-colors ${unreadCount > 0 ? 'animate-wiggle' : ''}`} />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-white text-[10px] font-black flex items-center justify-center rounded-full ring-2 ring-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>
            </Popover.Trigger>

            <Popover.Portal>
                <Popover.Content 
                    align="end" 
                    sideOffset={8}
                    className="z-[999] w-96 bg-white/80 backdrop-blur-xl border border-white/40 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] rounded-3xl overflow-hidden focus:outline-none animate-in fade-in zoom-in duration-200"
                >
                    <div className="flex flex-col max-h-[32rem]">
                        {/* Header */}
                        <div className="flex items-center justify-between p-6 border-b border-slate-100/50">
                            <div>
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tighter">Notification_Center</h3>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                                    {unreadCount} Unread Actions
                                </p>
                            </div>
                            {unreadCount > 0 && (
                                <button 
                                    onClick={() => markAllAsRead()}
                                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-primary transition-all duration-200"
                                    title="Mark all as read"
                                >
                                    <CheckCheck className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        {/* Notifications List */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                            {isLoading ? (
                                <div className="p-8 text-center">
                                    <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Syncing_Streams...</p>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                        <Inbox className="w-6 h-6 text-slate-300" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-400">All systems clear</p>
                                </div>
                            ) : (
                                notifications.map((n) => (
                                    <button
                                        key={n.id}
                                        onClick={() => handleNotificationClick(n)}
                                        className={`w-full text-left p-4 rounded-2xl transition-all duration-200 group flex gap-4 ${
                                            n.is_read 
                                                ? 'hover:bg-slate-50/50 opacity-60 hover:opacity-100' 
                                                : 'bg-primary/[0.03] hover:bg-primary/[0.06] border-l-4 border-l-primary'
                                        }`}
                                    >
                                        <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center bg-white shadow-sm border border-slate-100 group-hover:scale-110 transition-transform`}>
                                            {getIcon(n.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-[9px] font-black text-primary uppercase tracking-widest">
                                                    {n.type.replace(/_/g, ' ')}
                                                </span>
                                                <span className="text-[9px] text-slate-400 font-bold whitespace-nowrap ml-2">
                                                    {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                                                </span>
                                            </div>
                                            <p className={`text-[13px] leading-relaxed break-words line-clamp-2 ${n.is_read ? 'text-slate-600' : 'text-slate-900 font-bold'}`}>
                                                {n.message}
                                            </p>
                                            {n.from_user_name && (
                                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2 flex items-center gap-1.5">
                                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                    Action initiated by {n.from_user_name}
                                                </p>
                                            )}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>

                    </div>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    );
};

export default NotificationPopover;
