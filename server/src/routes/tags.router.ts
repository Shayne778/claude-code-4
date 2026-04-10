import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.middleware';
import { tagService } from '../services/tag.service';

const router = Router();

const createTagSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

router.get('/', (_req, res, next) => {
  try {
    const tags = tagService.listTags();
    res.json({ data: tags });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(createTagSchema), (req, res, next) => {
  try {
    const tag = tagService.createTag(req.body);
    res.status(201).json({ data: tag });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    tagService.deleteTag(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
