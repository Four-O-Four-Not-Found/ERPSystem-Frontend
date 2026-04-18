export interface UsersTableProps {
  users: any[];
  isLoading: boolean;
  onEdit: (user: any) => void;
  onStatusToggle: (user: any) => void;
  onDelete: (user: any) => void;
  onSelect: (user: any) => void;
}
