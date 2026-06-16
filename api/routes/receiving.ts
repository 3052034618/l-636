import { Router, type Request, type Response } from 'express';
import { getAllReceivingRecords, createReceivingRecord } from '../data/store.js';

const router = Router();

router.get('/', (req: Request, res: Response): void => {
  try {
    const allocationId = req.query.allocationId as string | undefined;
    const data = getAllReceivingRecords(allocationId);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取收货记录失败' });
  }
});

router.post('/scan', (req: Request, res: Response): void => {
  try {
    const { allocationId, warehouseId, receivedBy, items } = req.body;
    if (!allocationId || !warehouseId || !receivedBy || !items) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const data = createReceivingRecord({
      allocationId,
      warehouseId,
      receivedBy,
      items,
      receivedAt: new Date().toISOString(),
    });
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '创建收货记录失败' });
  }
});

export default router;
