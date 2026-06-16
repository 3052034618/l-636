import { Router, type Request, type Response } from 'express';
import { getAllApprovals, getApprovalById, processApproval } from '../data/store.js';

const router = Router();

router.get('/', (req: Request, res: Response): void => {
  try {
    const relatedType = req.query.relatedType as string | undefined;
    const action = req.query.action as string | undefined;
    const data = getAllApprovals(relatedType, action);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '获取审批列表失败' });
  }
});

router.post('/:id/action', (req: Request, res: Response): void => {
  try {
    const { action, comment } = req.body;
    if (!action || !['approved', 'rejected'].includes(action)) {
      res.status(400).json({ success: false, error: '无效的审批操作' });
      return;
    }
    const record = getApprovalById(req.params.id);
    if (!record) {
      res.status(404).json({ success: false, error: '审批记录不存在' });
      return;
    }
    if (record.action !== 'pending') {
      res.status(400).json({ success: false, error: '该审批已处理' });
      return;
    }
    const data = processApproval(req.params.id, action, comment || '');
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: '处理审批失败' });
  }
});

export default router;
