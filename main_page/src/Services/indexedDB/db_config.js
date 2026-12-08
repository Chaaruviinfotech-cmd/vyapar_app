import Dexie from "dexie";

const localDB = new Dexie("localDB");

localDB.version(2).stores({
    parties: 'id, businessId, name, phone, sync_status',
    items: 'id, businessId, name, itemType, sync_status',
    invoices: 'id, businessId, invoiceNo, customerName, grandTotal, sync_status',
    purchases: 'id, businessId, billNo, totalAmount, sync_status',
    bank_accounts: 'id, businessId, accountName, accountType, sync_status',
    sync_queue: '++id, entity, action, recordId, status, createdAt',
});

export default localDB;