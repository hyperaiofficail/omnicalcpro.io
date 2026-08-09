import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

interface InvoiceFlowDB extends DBSchema {
  businessProfile: {
    key: string;
    value: {
      id: string;
      businessName: string;
      logo?: string;
      address?: string;
      city?: string;
      state?: string;
      country?: string;
      postalCode?: string;
      phone?: string;
      email?: string;
      website?: string;
      taxNumber?: string;
      registrationNumber?: string;
      defaultCurrency?: string;
      defaultTaxRate?: number;
      defaultInvoicePrefix?: string;
      defaultPaymentTerms?: string;
      defaultNotes?: string;
      defaultFooter?: string;
    };
  };
  customers: {
    key: string;
    value: {
      id: string;
      name: string;
      company?: string;
      email?: string;
      phone?: string;
      address?: string;
      city?: string;
      state?: string;
      country?: string;
      postalCode?: string;
      taxNumber?: string;
      notes?: string;
      createdAt: string;
      updatedAt: string;
    };
    indexes: { 'by-name': string };
  };
  products: {
    key: string;
    value: {
      id: string;
      name: string;
      sku?: string;
      category?: string;
      description?: string;
      unit?: string;
      price: number;
      taxRate?: number;
      createdAt: string;
      updatedAt: string;
    };
    indexes: { 'by-name': string; 'by-category': string };
  };
  invoices: {
    key: string;
    value: {
      id: string;
      invoiceNumber: string;
      invoiceDate: string;
      dueDate?: string;
      referenceNumber?: string;
      purchaseOrderNumber?: string;
      customerId: string;
      status: 'Draft' | 'Issued' | 'Paid' | 'Partially Paid' | 'Overdue' | 'Cancelled' | 'Archived';
      items: Array<{
        productId?: string;
        productName: string;
        description?: string;
        quantity: number;
        unit?: string;
        unitPrice: number;
        discount: number;
        tax: number;
        lineTotal: number;
      }>;
      subtotal: number;
      discountTotal: number;
      taxableAmount: number;
      taxTotal: number;
      shipping: number;
      otherCharges: number;
      grandTotal: number;
      notes?: string;
      terms?: string;
      createdAt: string;
      updatedAt: string;
    };
    indexes: { 'by-invoiceNumber': string; 'by-customerId': string; 'by-date': string; 'by-status': string };
  };
}

let dbPromise: Promise<IDBPDatabase<InvoiceFlowDB>> | null = null;

export const getDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<InvoiceFlowDB>('invoice-flow-db', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('businessProfile')) {
          db.createObjectStore('businessProfile', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('customers')) {
          const customerStore = db.createObjectStore('customers', { keyPath: 'id' });
          customerStore.createIndex('by-name', 'name');
        }
        if (!db.objectStoreNames.contains('products')) {
          const productStore = db.createObjectStore('products', { keyPath: 'id' });
          productStore.createIndex('by-name', 'name');
          productStore.createIndex('by-category', 'category');
        }
        if (!db.objectStoreNames.contains('invoices')) {
          const invoiceStore = db.createObjectStore('invoices', { keyPath: 'id' });
          invoiceStore.createIndex('by-invoiceNumber', 'invoiceNumber');
          invoiceStore.createIndex('by-customerId', 'customerId');
          invoiceStore.createIndex('by-date', 'invoiceDate');
          invoiceStore.createIndex('by-status', 'status');
        }
      },
    });
  }
  return dbPromise;
};
