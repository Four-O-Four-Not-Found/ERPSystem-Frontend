import { useState, useMemo } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Bell, CheckCheck, Inbox, Truck, ShoppingBag, CreditCard, AlertCircle, Package } from "lucide-react";
import {
    Notification,
    useGetNotificationsQuery,
    useMarkAsReadMutation,
    useMarkAllAsReadMutation,
} from "../api/notificationApi";
import { useAuth } from "../../../app/auth";
import { resolveNotificationRoute } from "../utils/notificationRoutes";
import { useNavigate } from "react-router";
import { formatDistanceToNow } from "date-fns";

function getNotificationId(notification: Notification) {
    return notification.id || notification.notification_id;
}

function formatNotificationType(type?: string) {
    return String(type || "system_alert").replace(/_/g, " ");
}

function formatNotificationTime(value?: string) {
    const date = value ? new Date(value) : null;

    if (!date || Number.isNaN(date.getTime())) {
        return "";
    }

    return formatDistanceToNow(date, { addSuffix: true });
}

const NotificationPopover = () => {
    const [open, setOpen] = useState(false);
    const { data: notifications = [], isLoading } = useGetNotificationsQuery();
    const sortedNotifications = useMemo(() => {
        return [...notifications].sort((a, b) => {
            if (a.is_read !== b.is_read) {
                return a.is_read ? 1 : -1;
            }
            return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
        });
    }, [notifications]);
    const [markAsRead] = useMarkAsReadMutation();
    const [markAllAsRead] = useMarkAllAsReadMutation();
    const navigate = useNavigate();
    const { user } = useAuth();

    const unreadCount = notifications.filter(n => !n.is_read).length;

    const handleNotificationClick = (n: Notification) => {
        const route = resolveNotificationRoute(n, user?.staff_type);
        const notificationId = getNotificationId(n);

        setOpen(false);
        navigate(route);

        if (!n.is_read && notificationId) {
            markAsRead(notificationId).unwrap().catch((error) => {
                console.warn("Failed to mark notification as read:", error);
            });
        }
    };

    const getIcon = (type: string) => {
        const normalizedType = String(type || "").toLowerCase();

        if (normalizedType.startsWith("restockrequest_") || normalizedType.startsWith("restock_request_")) return <ShoppingBag className="w-4 h-4 text-orange-500" />;
        if (normalizedType.startsWith("purchaseorder_") || normalizedType.startsWith("purchase_order_")) return <Package className="w-4 h-4 text-blue-500" />;
        if (normalizedType.startsWith("delivery_")) return <Truck className="w-4 h-4 text-green-500" />;
        if (normalizedType.startsWith("transaction_")) return <CreditCard className="w-4 h-4 text-purple-500" />;
        return <AlertCircle className="w-4 h-4 text-slate-500" />;
    };

    return (
        <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger asChild>
                <button className="relative rounded-xl p-2 transition-all duration-200 group hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 dark:hover:bg-[rgba(120,167,255,0.12)]">
                    <Bell className={`w-5 h-5 text-slate-600 group-hover:text-primary transition-colors dark:text-[#a6b4c8] dark:group-hover:text-[#d5e4ff] ${unreadCount > 0 ? 'animate-wiggle' : ''}`} />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-black text-white ring-2 ring-white dark:ring-[rgba(18,26,38,0.92)]">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </button>
            </Popover.Trigger>

            <Popover.Portal>
                <Popover.Content 
                    align="end" 
                    sideOffset={8}
                    className="z-[999] w-96 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] backdrop-blur-xl focus:outline-none animate-in fade-in zoom-in duration-200 dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(18,26,38,0.94)] dark:shadow-[0_24px_60px_rgba(3,8,18,0.45)]"
                >
                    <div className="flex flex-col max-h-[32rem]">
                        {/* Header */}
                        <div className="flex items-center justify-between border-b border-slate-100/50 p-6 dark:border-[rgba(148,163,184,0.14)]">
                            <div>
                                <h3 className="text-sm font-black uppercase tracking-tighter text-slate-900 dark:text-[#e8eef8]">Notification_Center</h3>
                                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-[#a6b4c8]">
                                    {unreadCount} Unread Actions
                                </p>
                            </div>
                            {unreadCount > 0 && (
                                <button 
                                    onClick={() => markAllAsRead()}
                                    className="rounded-lg p-2 text-slate-400 transition-all duration-200 hover:bg-slate-100 hover:text-primary dark:text-[#8ea2bf] dark:hover:bg-[rgba(120,167,255,0.12)] dark:hover:text-[#d5e4ff]"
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
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-[#8ea2bf]">Syncing_Streams...</p>
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-50 dark:bg-[rgba(120,167,255,0.12)]">
                                        <Inbox className="w-6 h-6 text-slate-300 dark:text-[#7f95b2]" />
                                    </div>
                                    <p className="text-xs font-bold text-slate-400 dark:text-[#a6b4c8]">All systems clear</p>
                                </div>
                            ) : (
                                sortedNotifications.map((n, index) => (
                                    <button
                                        key={getNotificationId(n) || `${n.type}-${n.created_at}-${index}`}
                                        onClick={() => handleNotificationClick(n)}
                                        className={`w-full text-left p-4 rounded-2xl transition-all duration-200 group flex gap-4 ${
                                            n.is_read 
                                                ? 'opacity-60 hover:bg-slate-50/50 hover:opacity-100 dark:hover:bg-[rgba(120,167,255,0.08)]' 
                                                : 'border-l-4 border-l-primary bg-primary/[0.03] hover:bg-primary/[0.06] dark:bg-[rgba(120,167,255,0.09)] dark:hover:bg-[rgba(120,167,255,0.14)]'
                                        }`}
                                    >
                                        <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center bg-white shadow-sm border border-slate-100 group-hover:scale-110 transition-transform dark:border-[rgba(148,163,184,0.16)] dark:bg-[rgba(25,35,49,0.96)]`}>
                                            {getIcon(n.type)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="text-[9px] font-black uppercase tracking-widest text-primary dark:text-[#9cc0ff]">
                                                    {formatNotificationType(n.type)}
                                                </span>
                                                <span className="ml-2 whitespace-nowrap text-[9px] font-bold text-slate-400 dark:text-[#8ea2bf]">
                                                    {formatNotificationTime(n.created_at)}
                                                </span>
                                            </div>
                                            <p className={`text-[13px] leading-relaxed break-words line-clamp-2 ${n.is_read ? 'text-slate-600 dark:text-[#b5c2d4]' : 'font-bold text-slate-900 dark:text-[#e8eef8]'}`}>
                                                {n.message}
                                            </p>
                                            {n.from_user_name && (
                                                <p className="mt-2 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-[#8ea2bf]">
                                                    <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-[#7f95b2]" />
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
