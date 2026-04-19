import { describe, it, expect } from 'vitest';
import { financeService } from '../financeService';

describe('FinanceService', () => {
  it('should fetch expenses', async () => {
    const response = await financeService.getExpenses({ pageNumber: 1, pageSize: 50 });
    expect(response.data).toHaveLength(1);
    expect(response.data[0].description).toBe('Office Supplies');
  });

  it('should create a new expense', async () => {
    const newExpense = {
      description: 'Monthly Rent',
      amount: 250000,
      category: 'Utilities',
      expense_date: new Date().toISOString()
    };
    
    const response = await financeService.createExpense(newExpense);
    expect(response.description).toBe('Monthly Rent');
  });
});
