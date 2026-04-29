import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuantityModalV3 } from "./QuantityModalV3";

describe("QuantityModalV3", () => {
	it("enables Add to Order immediately and confirms with a default quantity of 1", async () => {
		const user = userEvent.setup();
		const onConfirm = vi.fn();
		const onClose = vi.fn();

		render(
			<QuantityModalV3
				product={{
					product_id: "101",
					product_name: "Test Product",
					category: "General",
					unit_of_measure: "pc",
					weight_kg: 1,
					price: 2500,
					cost_price: 1800,
					description: "Test product description",
					pieces_per_unit: 1,
					added_by: "admin",
					supplier_id: null,
					status: "approved",
					is_deleted: false,
					inventory: {
						inventory_id: "5001",
						product_id: "101",
						warehouse_id: "12",
						quantity: 20,
						capacity: 100,
						warehouse: {
							warehouse_id: "12",
							warehouse_name: "Main Warehouse",
							location_address: "Site A",
							manager_id: null,
							is_active: true,
						},
					},
				}}
				onConfirm={onConfirm}
				onClose={onClose}
			/>,
		);

		const confirmButton = await screen.findByRole("button", {
			name: /add to order/i,
		});

		expect(confirmButton).toBeEnabled();

		await user.click(confirmButton);

		expect(onConfirm).toHaveBeenCalledWith(
			expect.objectContaining({
				product_id: "101",
				product_name: "Test Product",
			}),
			1,
			12,
			"Main Warehouse",
		);
		expect(onClose).not.toHaveBeenCalled();
	});

	it("falls back to the selected warehouse even when the product has no inventory record", async () => {
		const user = userEvent.setup();
		const onConfirm = vi.fn();
		const onClose = vi.fn();

		render(
			<QuantityModalV3
				product={{
					product_id: "202",
					product_name: "Fallback Product",
					category: "General",
					unit_of_measure: "pc",
					weight_kg: 1,
					price: 3500,
					cost_price: 2500,
					description: "Fallback product description",
					pieces_per_unit: 1,
					added_by: "admin",
					supplier_id: null,
					status: "approved",
					is_deleted: false,
				}}
				defaultWarehouseId={9}
				onConfirm={onConfirm}
				onClose={onClose}
			/>,
		);

		const confirmButton = await screen.findByRole("button", {
			name: /add to order/i,
		});

		await user.click(confirmButton);

		expect(onConfirm).toHaveBeenCalledWith(
			expect.objectContaining({
				product_id: "202",
				product_name: "Fallback Product",
			}),
			1,
			9,
			"Warehouse #9",
		);
	});
});
