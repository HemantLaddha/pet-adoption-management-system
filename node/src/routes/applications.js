import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { requireAuth, allowedRoles } from '../middleware/auth.js';
import Application from '../models/Application.js';
import Pet from '../models/Pet.js';

const router = Router();

// User: apply to adopt
router.post('/', requireAuth, allowedRoles('user', 'admin'),
  body('petId').isMongoId(),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
      const { petId, message } = req.body;
      const pet = await Pet.findById(petId);
      if (!pet) return res.status(404).json({ message: 'Required pet not found' });
      if (pet.status !== 'available') return res.status(400).json({ message: 'Pet is not available for adoption' });

      // Prevent duplicate application by same user
      const existing = await Application.findOne({ user: req.user.id, pet: petId });
      if (existing) return res.status(409).json({ message: 'You have already applied for this pet' });

      const app = await Application.create({ user: req.user.id, pet: petId, message });
      // Mark pet as pending when application created
      await Pet.findByIdAndUpdate(petId, { status: 'pending' });
      res.status(201).json(app);
    } catch (err) { next(err); }
  }
);

// User: view own applications
router.get('/my', requireAuth, allowedRoles('user', 'admin'), async (req, res, next) => {
  try {
    const apps = await Application.find({ user: req.user.id }).populate('pet');
    res.json(apps);
  } catch (err) { next(err); }
});

// Admin: list all applications
router.get('/', requireAuth, allowedRoles('admin'), async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const apps = await Application.find(filter).populate('user', 'name email').populate('pet');
    res.json(apps);
  } catch (err) { next(err); }
});

// Admin: approve/reject application
router.put('/:id/status', requireAuth, allowedRoles('admin'), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Please enter valid status' });
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found for the given ID' });

    app.status = status;
    await app.save();

    if (status === 'approved') {
      // Adopt the pet
      await Pet.findByIdAndUpdate(app.pet, { status: 'adopted' });
      // Reject all other pending applications for the same pet
      await Application.updateMany({ pet: app.pet, _id: { $ne: app._id }, status: 'pending' }, { $set: { status: 'rejected' } });
    } else if (status === 'rejected') {
      // If all applications are non-pending, set pet back to available
      const pendingCount = await Application.countDocuments({ pet: app.pet, status: 'pending' });
      if (pendingCount === 0) {
        const pet = await Pet.findById(app.pet);
        if (pet && pet.status !== 'adopted') {
          await Pet.findByIdAndUpdate(app.pet, { status: 'available' });
        }
      }
    }

    const populated = await Application.findById(app._id).populate('user', 'name email').populate('pet');
    res.json(populated);
  } catch (err) { next(err); }
});

export default router;
