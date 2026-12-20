import { Request, Response, NextFunction } from 'express';
import * as service from '../service/laboratorium.service';
import ApiError from '../utils/ApiError';
import { success } from '../utils/response';
import { CreateLaboratoriumInput, UpdateLaboratoriumInput, FindAllFilters } from '../types/laboratorium';

export const getAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, minKapasitas, search, sortBy, order } = req.query;
    const filters: FindAllFilters = {
      status: status as FindAllFilters['status'],
      minKapasitas: minKapasitas !== undefined ? Number(minKapasitas) : undefined,
      search: search as string | undefined,
      sortBy: sortBy as FindAllFilters['sortBy'],
      order: order as FindAllFilters['order'],
    };
    const data = await service.findAll(filters);
    // GET List: 200 OK
    return success(res, { statusCode: 200, message: 'Daftar laboratorium berhasil diambil', data });
  } catch (err) { next(err); }
};

export const getById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lab = await service.findById(Number(req.params.id));
    if (!lab) throw new ApiError(404, `Laboratorium dengan id ${req.params.id} tidak ditemukan`);
    // GET Detail: 200 OK
    return success(res, { statusCode: 200, message: 'Detail laboratorium', data: lab });
  } catch (err) { next(err); }
};

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lab = await service.create(req.body as CreateLaboratoriumInput);
    res.setHeader('Location', `/api/laboratorium/${lab.id}`);
    // POST: 201 Created
    return success(res, { statusCode: 201, message: 'Laboratorium berhasil dibuat', data: lab });
  } catch (err) { next(err); }
};

export const update = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lab = await service.update(Number(req.params.id), req.body as UpdateLaboratoriumInput);
    if (!lab) throw new ApiError(404, `Laboratorium dengan id ${req.params.id} tidak ditemukan`);
    // PUT: 200 OK
    return success(res, { statusCode: 200, message: 'Laboratorium berhasil diperbarui', data: lab });
  } catch (err) { next(err); }
};

export const patch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lab = await service.update(Number(req.params.id), req.body as UpdateLaboratoriumInput);
    if (!lab) throw new ApiError(404, `Laboratorium dengan id ${req.params.id} tidak ditemukan`);
    // PATCH: 200 OK
    return success(res, { statusCode: 200, message: 'Laboratorium berhasil diperbarui sebagian', data: lab });
  } catch (err) { next(err); }
};

export const remove = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const lab = await service.remove(Number(req.params.id));
    if (!lab) throw new ApiError(404, `Laboratorium dengan id ${req.params.id} tidak ditemukan`);
    // DELETE: 204 No Content (Tanpa JSON Body)
    return res.status(204).send();
  } catch (err) { next(err); }
};