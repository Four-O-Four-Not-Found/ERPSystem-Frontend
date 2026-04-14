import { useState } from "react";
import { Search, ShoppingCart, User } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/organisms/card";

const POSPage = () => {
  const [cart, setCart] = useState([]);
  const cashierName = "Maria Garcia";


  return (
    <div className="h-full flex bg-gray-50 p-6 gap-6">
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Point of Sale</h2>
          <div className="flex items-center gap-2">
             <User size={18} className="text-gray-400" />
             <span className="font-medium">{cashierName}</span>
          </div>
        </div>
        
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <Input
                placeholder="Scan barcode or type product name..."
                className="pl-10"
              />
            </div>
            <p className="text-gray-500 text-center py-10">Select products to begin</p>
          </CardContent>
        </Card>
      </div>

      <Card className="w-80 h-fit">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart size={18} /> Current Order
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-400 text-center py-4">Cart is empty</p>
          <Button className="w-full mt-4" disabled>Checkout</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default POSPage;
