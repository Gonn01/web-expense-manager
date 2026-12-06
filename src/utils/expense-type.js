import { ExpenseType } from '@/utils/enums';

export const isIncome = (item) => item.type === ExpenseType.INGRESO;
