import { Router, type Request, type Response } from 'express';
import {
  getLowStockAlerts,
  getAllReplenishmentOrders,
  getReplenishmentById,
  createReplenishmentOrder,
} from '../data/store.js';

const router = Router();

router.get('/alerts', (req: Request, res: Response): void => {
  try {
    const warehouseId = req.query.warehouseId as string | undefined;
    const data = getLowStockAlerts(warehouseId);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取低库存预警失败' });
  }
});

router.get('/', (req: Request, res: Response): void => {
  try {
    const status = req.query.status as string | undefined;
    const data = getAllReplenishmentOrders(status);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取补货订单列表失败' });
  }
});

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const data = getReplenishmentById(req.params.id);
    if (!data) {
      res.status(404).json({ success: false, error: '补货订单不存在' });
      return;
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取补货订单详情失败' });
  }
});

router.post('/', (req: Request, res: Response): void => {
  try {
    const { warehouseId, warehouseName, items, supplier } = req.body;
    if (!warehouseId || !warehouseName || !items || !supplier) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const data = createReplenishmentOrder({
      warehouseId,
      warehouseName,
      items,
      supplier,
      status: 'pending',
      approvalLevel: 0,
      maxApprovalLevel: 2,
    });
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '创建补货订单失败' });
  }
});

export default router;
