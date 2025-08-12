import { create } from 'zustand';

interface Payment {
  id: string;
  date: string;
  amount: number;
  type: 'RENT' | 'DEPOSIT' | 'OTHER';
  status: 'PAID' | 'PENDING' | 'FAILED';
  description?: string;
}

interface PaymentStore {
  payments: Payment[];
  loading: boolean;
  error: string | null;
  fetchPayments: (userId: string, role: 'OWNER' | 'TENANT') => Promise<void>;
  createPayment: (payment: Omit<Payment, 'id' | 'status'>) => Promise<void>;
  updatePaymentStatus: (paymentId: string, status: Payment['status']) => Promise<void>;
}

export const usePaymentStore = create<PaymentStore>((set) => ({
  payments: [],
  loading: false,
  error: null,

  fetchPayments: async (userId: string, role: 'OWNER' | 'TENANT') => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`/api/${role.toLowerCase()}/payments?userId=${userId}`);
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.message || 'Failed to fetch payments');
      
      set({ payments: data.payments });
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  createPayment: async (payment) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payment),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.message || 'Failed to create payment');
      
      set((state) => ({
        payments: [...state.payments, data.payment],
      }));
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  updatePaymentStatus: async (paymentId: string, status) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`/api/payments/${paymentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.message || 'Failed to update payment status');
      
      set((state) => ({
        payments: state.payments.map((payment) =>
          payment.id === paymentId ? { ...payment, status } : payment
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },
}));
