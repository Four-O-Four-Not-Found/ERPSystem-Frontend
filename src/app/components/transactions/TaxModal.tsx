import { X } from "lucide-react";
import * as S from "../TransactionHistory.styles";
import * as B from "../../../core/styles/BaseComponents.styles";

interface TaxModalProps {
  isOpen: boolean;
  onClose: () => void;
  taxConfiguration: any;
  taxInput: string;
  setTaxInput: (val: string) => void;
  handleSave: () => void;
  taxHistory: any[];
}

const TaxModal = ({
  isOpen,
  onClose,
  taxConfiguration,
  taxInput,
  setTaxInput,
  handleSave,
  taxHistory,
}: TaxModalProps) => {
  if (!isOpen) return null;

  return (
    <S.ModalOverlay onClick={onClose}>
      <S.ModalContent onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Tax Percentage</h3>
            <p className="mt-1 text-sm text-gray-500">Updating this percentage changes the sales tax used on the cashier side.</p>
          </div>
          <B.IconButton onClick={onClose}>
            <X size={20} />
          </B.IconButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[20rem_minmax(0,1fr)] gap-6 flex-1 overflow-hidden">
          <div className="space-y-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <div className="text-xs uppercase tracking-wider text-emerald-700">Current Tax</div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{taxConfiguration?.percentage || 0}%</div>
              <div className="mt-2 text-xs text-gray-600">Updated {taxConfiguration?.updated_at ? new Date(taxConfiguration.updated_at).toLocaleString() : "N/A"}</div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">New Tax Percentage</label>
              <B.Input
                type="number"
                min="0"
                step="0.01"
                value={taxInput}
                onChange={(e) => setTaxInput(e.target.value)}
                placeholder="Enter tax percentage"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <B.Button variant="secondary" className="flex-1" onClick={onClose}>Cancel</B.Button>
              <B.Button variant="success" className="flex-1" onClick={handleSave}>Save Tax</B.Button>
            </div>
          </div>

          <div className="overflow-y-auto rounded-lg border border-gray-200">
            <div className="border-b border-gray-200 p-4">
              <h4 className="font-medium text-gray-900">Tax Change History</h4>
            </div>
            <div className="p-4 space-y-3">
              {taxHistory.map((entry) => (
                <div key={entry.id} className="rounded-lg border border-gray-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{entry.previous_percentage}% to {entry.next_percentage}%</div>
                      <div className="text-xs text-gray-500 mt-1">{new Date(entry.updated_at).toLocaleString()}</div>
                    </div>
                    <B.Badge variant="success">Tax Update</B.Badge>
                  </div>
                  <div className="mt-2 text-sm text-gray-600">Updated by {entry.updatedByName}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </S.ModalContent>
    </S.ModalOverlay>
  );
};

export default TaxModal;
