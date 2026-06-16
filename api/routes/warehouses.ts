import { Router, type Request, type Response } from 'express';
import { getAllWarehouses, getWarehouseById, getWarehouseInventory } from '../data/store.js';

const router = Router();

router.get('/', (_req: Request, res: Response): void => {
  try {
    const data = getAllWarehouses();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取仓库列表失败' });
  }
});

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const data = getWarehouseById(req.params.id);
    if (!data) {
      res.status(404).json({ success: false, error: '仓库不存在' });
      return;
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取仓库详情失败' });
  }
});

router.get('/:id/inventory', (req: Request, res: Response): void => {
  try {
    const warehouse = getWarehouseById(req.params.id);
    if (!warehouse) {
      res.status(404).json({ success: false, error: '仓库不存在' });
      return;
    }
    const data = getWarehouseInventory(req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取库存失败' });
  }
});

export default router;
