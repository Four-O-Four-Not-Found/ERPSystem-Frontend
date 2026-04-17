import { useState, useEffect, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../../app/store";
import { setUsers as setUsersAction } from "../redux/userSlice";
import { supabase } from "../../../lib/supabase";
import { toast } from "sonner";

export function useUsersPage() {
    const dispatch = useAppDispatch();
    const { users } = useAppSelector((state) => state.users);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUserId, setEditingUserId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [formValues, setFormValues] = useState({
        name: "",
        phone: "",
        email: "",
        role: "Cashier"
    });
    const [errors, setErrors] = useState<any>({});
    const [generatedCredentials, setGeneratedCredentials] = useState<any>(null);

    const stats = useMemo(() => {
        const active = users.filter(u => u.status === "Active").length;
        return {
            total: users.length,
            active,
            inactive: users.length - active
        };
    }, [users]);

    const loadUsers = async () => {
        setIsLoading(true);
        const [{ data: directoryRows }, { data: infoRows }] = await Promise.all([
            supabase.from("staff_directory").select("*").neq("staff_type", "admin"),
            supabase.from("staff_information").select("*")
        ]);

        if (directoryRows && infoRows) {
            const mapped = directoryRows.map(d => {
                const info = infoRows.find(i => i.staff_id === d.staff_id);
                return {
                    id: d.staff_id,
                    name: `${info?.firstname || ""} ${info?.lastname || ""}`.trim(),
                    email: d.email,
                    phone: info?.phone_number ? String(info.phone_number) : "",
                    role: d.staff_type === "inventory_manager" ? "Inventory Manager" : "Cashier",
                    status: d.status === "active" ? "Active" : "Inactive"
                };
            });
            dispatch(setUsersAction(mapped));
        }
        setIsLoading(false);
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleFieldChange = (field: string, value: string) => {
        setFormValues(prev => ({ ...prev, [field]: value }));
        setErrors(prev => ({ ...prev, [field]: undefined }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        // Simplified for now - actual RPC calls would go here
        toast.info("User operations refactored (Mock for now)");
        setIsSaving(false);
        setIsModalOpen(false);
    };

    return {
        users,
        stats,
        isLoading,
        isSaving,
        isModalOpen,
        setIsModalOpen,
        isEditing: !!editingUserId,
        editingUserId,
        setEditingUserId,
        deleteTarget,
        setDeleteTarget,
        formValues,
        setFormValues,
        errors,
        generatedCredentials,
        setGeneratedCredentials,
        handleFieldChange,
        handleSubmit,
        onStatusToggle: (user: any) => toast.info(`Toggling status for ${user.name}`),
    };
}
