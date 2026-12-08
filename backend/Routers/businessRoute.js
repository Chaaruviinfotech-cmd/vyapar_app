const express = require('express');
const router = express.Router();
const {
  registerBusiness,
  loginBusiness,
  addParty,
  getParties,
  addPurchase,
  getPurchases,
  createInvoice,
  getInvoices,
  syncPush,
  updateParty,
  deleteParty,
  updatePurchase,
  deletePurchase,
  updateInvoice,
  deleteInvoice,
  addItem,
  getItems,
  updateItem,
  deleteItem,
  addBankAccount,
  getBankAccounts,
  deleteBankAccount,
  getReports,
  getItemTransactions,
} = require('../Controllers/businessController');

router.post('/business/register', registerBusiness);
router.post('/business/login', loginBusiness);
router.post('/parties', addParty);
router.get('/parties/:businessId', getParties);
router.put('/parties/:id', updateParty);
router.delete('/parties/:id', deleteParty);
router.post('/purchases', addPurchase);
router.get('/purchases/:businessId', getPurchases);
router.put('/purchases/:id', updatePurchase);
router.delete('/purchases/:id', deletePurchase);
router.post('/invoices', createInvoice);
router.get('/invoices/:businessId', getInvoices);
router.put('/invoices/:id', updateInvoice);
router.delete('/invoices/:id', deleteInvoice);
router.post('/items', addItem);
router.get('/items/:businessId', getItems);
router.get('/items/:businessId/transactions/:itemName', getItemTransactions);
router.put('/items/:id', updateItem);
router.delete('/items/:id', deleteItem);
router.post('/bank-accounts', addBankAccount);
router.get('/bank-accounts/:businessId', getBankAccounts);
router.delete('/bank-accounts/:id', deleteBankAccount);
router.get('/reports/:businessId', getReports);
router.post('/sync/push', syncPush);

module.exports = router;
