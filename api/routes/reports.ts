import { Router, type Request, type Response } from 'express';
import { getDashboardData, getMonthlyReport } from '../data/store.js';

const router = Router();

router.get('/dashboard', (req: Request, res: Response): void => {
  try {
    const warehouseId = req.query.warehouseId as string | undefined;
    const category = req.query.category as string | undefined;
    const data = getDashboardData(warehouseId, category);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取仪表盘数据失败' });
  }
});

router.get('/monthly', (req: Request, res: Response): void => {
  try {
    const month = req.query.month as string;
    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      res.status(400).json({ success: false, error: '请提供有效的月份参数 (YYYY-MM)' });
      return;
    }
    const data = getMonthlyReport(month);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取月度报告失败' });
  }
});

export default router;
