import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Pet from '../models/Pet.js';
import { requireAuth, allowedRoles } from '../middleware/auth.js';

const router = Router();

// Public: list pets with search/filter/pagination
router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, q, species, breed, minAge, maxAge, status = 'available' } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (species) filter.species = new RegExp('^' + species + '$', 'i');
    if (breed) filter.breed = new RegExp(breed, 'i');
    if (q) filter.$or = [
      { name: new RegExp(q, 'i') },
      { breed: new RegExp(q, 'i') }
    ];
    if (minAge) filter.age = { ...(filter.age || {}), $gte: Number(minAge) };
    if (maxAge) filter.age = { ...(filter.age || {}), $lte: Number(maxAge) };

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Pet.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Pet.countDocuments(filter)
    ]);

    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) { next(err); }
});

// Public: pet details
router.get('/:id', async (req, res, next) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    res.json(pet);
  } catch (err) { next(err); }
});

// Admin: create pet
router.post('/', requireAuth, allowedRoles('admin'),
  body('name').notEmpty(),
  body('species').notEmpty(),
  body('age').isInt({ min: 0 }).optional(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const pet = await Pet.create(req.body);
      res.status(201).json(pet);
    } catch (err) { next(err); }
  }
);

// Admin: update pet
router.put('/:id', requireAuth, allowedRoles('admin'), async (req, res, next) => {
  try {
    const updated = await Pet.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: 'Pet not found' });
    res.json(updated);
  } catch (err) { next(err); }
});

// Admin: delete pet
router.delete('/:id', requireAuth, allowedRoles('admin'), async (req, res, next) => {
  try {
    const deleted = await Pet.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Pet not found' });
    res.status(204).send();
  } catch (err) { next(err); }
});

// Admin: manually update status
router.put('/:id/status', requireAuth, allowedRoles('admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['available', 'pending', 'adopted'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const pet = await Pet.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    res.json(pet);
  } catch (err) { next(err); }
});

export default router;
