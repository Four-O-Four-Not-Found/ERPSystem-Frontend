import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import * as S from '../pages/POSTerminalV3.styles';
import { Product } from '../../../core/types/inventory';

interface ProductCatalogV3Props {
    products: Product[];
    categories: string[];
    onSelectProduct: (product: Product) => void;
}

export const ProductCatalogV3: React.FC<ProductCatalogV3Props> = ({
    products,
    categories,
    onSelectProduct
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    const filteredProducts = useMemo(() => {
        return products.filter((p) => {
            const matchesSearch = p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                p.sku.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesCategory = selectedCategory === 'all' || p.category?.toLowerCase() === selectedCategory.toLowerCase();
            return matchesSearch && matchesCategory;
        });
    }, [products, searchQuery, selectedCategory]);

    return (
        <S.RightPanel>
            <S.CatalogArea>
                {/* Search Bar */}
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text"
                        placeholder="Search product name or SKU..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all text-sm font-medium"
                    />
                </div>

                {/* Category Navigation */}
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

                {/* Product Tiles */}
                <S.ProductGrid className="custom-scrollbar">
                    {filteredProducts.map((product) => (
                        <S.ProductTile key={product.product_id} onClick={() => onSelectProduct(product)}>
                            <div className="text-[10px] font-bold text-blue-600 mb-1">{product.category}</div>
                            <S.TileName>{product.product_name}</S.TileName>
                            <S.TilePrice>₱{(product.price / 100).toFixed(2)}</S.TilePrice>
                        </S.ProductTile>
                    ))}
                </S.ProductGrid>
            </S.CatalogArea>
        </S.RightPanel>
    );
};
