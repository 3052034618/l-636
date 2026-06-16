import { Router, type Request, type Response } from 'express';
import {
  getAllAllocations,
  getAllocationById,
  createAllocation,
  updateAllocationStatus,
  calculateRequiredItems,
  generateAllocationPlans,
} from '../data/store.js';

const router = Router();

router.get('/', (req: Request, res: Response): void => {
  try {
    const status = req.query.status as string | undefined;
    const data = getAllAllocations(status);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取调拨列表失败' });
  }
});

router.get('/:id', (req: Request, res: Response): void => {
  try {
    const data = getAllocationById(req.params.id);
    if (!data) {
      res.status(404).json({ success: false, error: '调拨记录不存在' });
      return;
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取调拨详情失败' });
  }
});

router.post('/calculate', (req: Request, res: Response): void => {
  try {
    const { eventType, eventLevel, population } = req.body;
    if (!eventType || !eventLevel || !population) {
      res.status(400).json({ success: false, error: '缺少必要参数: eventType, eventLevel, population' });
      return;
    }
    const requiredItems = calculateRequiredItems(eventType, eventLevel, population);
    const plans = generateAllocationPlans(requiredItems);
    res.json({ success: true, data: { requiredItems, plans } });
  } catch (error) {
    res.status(500).json({ success: false, error: '计算物资需求失败' });
  }
});

router.post('/', (req: Request, res: Response): void => {
  try {
    const { eventType, eventLevel, affectedArea, estimatedPopulation, plan, requiredItems } = req.body;
    if (!eventType || !eventLevel || !affectedArea || !estimatedPopulation || !plan || !requiredItems) {
      res.status(400).json({ success: false, error: '缺少必要参数' });
      return;
    }
    const data = createAllocation({ eventType, eventLevel, affectedArea, estimatedPopulation, plan, requiredItems });
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '创建调拨记录失败' });
  }
});

router.put('/:id/status', (req: Request, res: Response): void => {
  try {
    const { status } = req.body;
    if (!status) {
      res.status(400).json({ success: false, error: '缺少状态参数' });
      return;
    }
    const data = updateAllocationStatus(req.params.id, status);
    if (!data) {
      res.status(404).json({ success: false, error: '调拨记录不存在' });
      return;
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '更新调拨状态失败' });
  }
});

export default router;
