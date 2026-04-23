import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import * as S from '../pages/POSTerminalV3.styles';
import { Product } from '../../../core/types/inventory';

interface ProductCatalogV3Props {
    products: Product[];
    categories: string[];
    onSelectProduct: (product: Product) => void;
    productStocks?: Record<number, number>;
}

export const ProductCatalogV3: React.FC<ProductCatalogV3Props> = ({
    products,
    categories,
    onSelectProduct,
    productStocks = {}
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const filteredProducts = useMemo(() => {
        return products.filter((p) => {
            const matchesSearch = p.product_name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = selectedCategory === 'all' || p.category?.toLowerCase() === selectedCategory.toLowerCase();
            return matchesSearch && matchesCategory;
        });
    }, [products, searchQuery, selectedCategory]);

    return (
        <S.RightPanel>
            <S.CatalogArea>
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                        type="text"
                        placeholder="Search product name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-12 w-full rounded-xl border border-slate-300 bg-white/95 pl-12 pr-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-slate-900 focus:ring-4 focus:ring-slate-900/10"
                    />
                </div>

                <S.CategoryTabs>
                    <S.CategoryTab
                        active={selectedCategory === 'all'}
                        onClick={() => setSelectedCategory('all')}
                    >
                        All Categories
                    </S.CategoryTab>
                    {categories.map((cat) => (
                        <S.CategoryTab
                            key={cat}
                            active={selectedCategory === cat.toLowerCase()}
                            onClick={() => setSelectedCategory(cat.toLowerCase())}
                        >
                            {cat}
                        </S.CategoryTab>
                    ))}
                </S.CategoryTabs>

                <S.ProductGrid className="custom-scrollbar">
                    {filteredProducts.map((product) => {
                        const stock = productStocks[product.product_id] ?? 0;
                        const isOutOfStock = stock <= 0;
                        const warehouseCount = product.inventory_levels?.length || 0;
                        const hasMultipleWarehouses = warehouseCount > 1;
                        
                        return (
                            <S.ProductTile 
                                key={product.product_id} 
                                onClick={() => !isOutOfStock && onSelectProduct(product)}
                                disabled={isOutOfStock}
                            >
                                {isOutOfStock && <S.SoldOutBadge>Out of Stock</S.SoldOutBadge>}
                                <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">{product.category}</div>
                                <S.TileName>{product.product_name}</S.TileName>
                                <S.TilePrice>PHP {(product.price / 100).toFixed(2)}</S.TilePrice>
                                <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-[0.16em]">
                                    <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-600">
                                        {stock} {product.unit_of_measure}
                                    </span>
                                    {hasMultipleWarehouses ? (
                                        <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700">
                                            {warehouseCount} warehouses
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-700">
                                            Single warehouse
                                        </span>
                                    )}
                                </div>
                            </S.ProductTile>
                        );
                    })}
                </S.ProductGrid>
            </S.CatalogArea>
        </S.RightPanel>
    );
};
