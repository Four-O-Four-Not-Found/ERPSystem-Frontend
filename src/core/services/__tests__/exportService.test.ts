import { describe, expect, it } from 'vitest';
import { buildInventoryPdfRows } from '../exportService';

describe('buildInventoryPdfRows', () => {
	it('maps warehouse inventory rows into populated PDF table rows', () => {
		const rows = buildInventoryPdfRows([
			{
				product_id: 'prod-1',
				product_name: 'Hammer Drill',
				category: 'Tools',
				price: 259900,
				quantity: 12,
				stock_status: 'in_stock',
				stocks: 12,
				capacity: 50,
				stock_minimum: 5,
				status: 'approved',
				unit_of_measure: 'piece',
				weight_kg: 0,
				cost_price: 0,
				description: '',
				added_by: '',
				supplier_id: null,
				is_deleted: false,
				location_aisle: 'A-1',
			},
		] as any);

		expect(rows).toEqual([
			['prod-1', 'Hammer Drill', 'Tools', '12', 'in_stock', '2599.00'],
		]);
	});

	it('falls back to quantity-based status when stock_status is missing', () => {
		const rows = buildInventoryPdfRows([
			{
				product_id: 'prod-2',
				product_name: 'Angle Grinder',
				category: 'Tools',
				price: 99900,
				quantity: 0,
				stock_minimum: 3,
			},
		] as any);

		expect(rows[0]).toEqual([
			'prod-2',
			'Angle Grinder',
			'Tools',
			'0',
			'out',
			'999.00',
		]);
	});
});
