import { Plus, Search } from "lucide-react";
import SupplierSidebar from "../components/SupplierSidebar";
import SupplierDetails from "../components/SupplierDetails";
import SupplierPurchaseOrders from "../components/SupplierPurchaseOrders";
import { useSuppliersPage } from "../hooks/useSuppliersPage";
import * as S from "./SupplierPage.styles";

export default function SupplierPage() {
  const {
    suppliers,
    selectedSupplier,
    selectedPerformance,
    linkedProductsCount,
    purchaseOrders,
    selectedSupplierId,
    setSelectedSupplierId,
    searchQuery,
    setSearchQuery,
    getLeadTime,
  } = useSuppliersPage();

  return (
    <S.SupplierContainer>
      <S.SupplyHeader>
        <S.HeaderContent>
          <S.TitleSection>
            <div className="badge">
                <div className="dot" />
                <span className="text">Procurement Control</span>
            </div>
            <h1>Supply Chain Governance</h1>
            <p>Coordinate with global vendors, monitor transit times, and manage purchase volumes.</p>
          </S.TitleSection>

          <S.OnboardButton>
            <Plus size={18} />
            Onboard New Partner
            <div className="line" />
          </S.OnboardButton>
        </S.HeaderContent>
      </S.SupplyHeader>

      <S.MainGrid>
        <S.SidebarArea>
          <SupplierSidebar 
            suppliers={suppliers}
            selectedSupplierId={selectedSupplierId}
            onSelectSupplier={setSelectedSupplierId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            getLeadTime={getLeadTime}
          />
        </S.SidebarArea>

        <S.ContentArea>
          {selectedSupplier ? (
            <>
              <SupplierDetails 
                supplier={selectedSupplier}
                performance={selectedPerformance}
                linkedProductsCount={linkedProductsCount}
              />
              <SupplierPurchaseOrders 
                orders={purchaseOrders}
              />
            </>
          ) : (
            <S.EmptyState>
              <div className="icon-wrapper">
                <div className="pulse-bg" />
                <div className="icon-box">
                  <Search size={40} />
                </div>
              </div>
              <h3>Partner Vault</h3>
              <p>Select a strategic partner from the directory to review performance metrics and voucher history.</p>
            </S.EmptyState>
          )}
        </S.ContentArea>
      </S.MainGrid>
    </S.SupplierContainer>
  );
}
