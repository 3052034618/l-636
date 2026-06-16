import { Router, type Request, type Response } from 'express';
import { getAllTransportTasks, getTransportTaskById, getTransportAlerts, getEnvironmentData } from '../data/store.js';

const router = Router();

router.get('/', (req: Request, res: Response): void => {
  try {
    const allocationId = req.query.allocationId as string | undefined;
    const data = getAllTransportTasks(allocationId);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取运输任务列表失败' });
  }
});

router.get('/:allocationId', (req: Request, res: Response): void => {
  try {
    const tasks = getAllTransportTasks(req.params.allocationId);
    if (tasks.length === 0) {
      const single = getTransportTaskById(req.params.allocationId);
      if (!single) {
        res.status(404).json({ success: false, error: '运输任务不存在' });
        return;
      }
      const alerts = getTransportAlerts(single.id);
      res.json({ success: true, data: { ...single, allAlerts: alerts } });
      return;
    }
    const dataWithAlerts = tasks.map(t => ({
      ...t,
      allAlerts: getTransportAlerts(t.id),
    }));
    res.json({ success: true, data: dataWithAlerts });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取运输详情失败' });
  }
});

router.get('/:id/environment', (req: Request, res: Response): void => {
  try {
    const task = getTransportTaskById(req.params.id);
    if (!task) {
      res.status(404).json({ success: false, error: '运输任务不存在' });
      return;
    }
    const data = getEnvironmentData(req.params.id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取环境数据失败' });
  }
});

export default router;
