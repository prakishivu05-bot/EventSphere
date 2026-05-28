import SupplierService from '../services/supplier.service.js';
import ApiResponse from '../utils/apiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const createSupplier = asyncHandler(async (req, res) => {
  const supplier = await SupplierService.createSupplier(req.body);
  return ApiResponse.success(res, 'Supplier created successfully.', supplier, 201);
});

export const getAllSuppliers = asyncHandler(async (req, res) => {
  const suppliers = await SupplierService.getAllSuppliers();
  return ApiResponse.success(res, 'Suppliers retrieved successfully.', suppliers);
});

export const getSupplierById = asyncHandler(async (req, res) => {
  const supplier = await SupplierService.getSupplierById(req.params.id);
  if (!supplier) {
    return ApiResponse.error(res, 'Supplier not found.', 404);
  }
  return ApiResponse.success(res, 'Supplier retrieved successfully.', supplier);
});

export const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await SupplierService.updateSupplier(req.params.id, req.body);
  if (!supplier) {
    return ApiResponse.error(res, 'Supplier not found.', 404);
  }
  return ApiResponse.success(res, 'Supplier updated successfully.', supplier);
});

export const deleteSupplier = asyncHandler(async (req, res) => {
  const success = await SupplierService.deleteSupplier(req.params.id);
  if (!success) {
    return ApiResponse.error(res, 'Supplier not found.', 404);
  }
  return ApiResponse.success(res, 'Supplier deleted successfully.');
});

export const assignSupplierToEvent = asyncHandler(async (req, res) => {
  const { eventId, supplierId } = req.body;
  const mapping = await SupplierService.assignSupplierToEvent(eventId, supplierId);
  return ApiResponse.success(res, 'Supplier assigned to event successfully.', mapping);
});

export const removeSupplierFromEvent = asyncHandler(async (req, res) => {
  const { eventId, supplierId } = req.params;
  const success = await SupplierService.removeSupplierFromEvent(eventId, supplierId);
  if (!success) {
    return ApiResponse.error(res, 'Supplier event assignment not found.', 404);
  }
  return ApiResponse.success(res, 'Supplier unassigned from event successfully.');
});

export const getSuppliersForEvent = asyncHandler(async (req, res) => {
  const suppliers = await SupplierService.getSuppliersForEvent(req.params.eventId);
  return ApiResponse.success(res, 'Event suppliers retrieved successfully.', suppliers);
});
