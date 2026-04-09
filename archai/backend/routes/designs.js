const express = require('express');
const router = express.Router();
const {
  getDesigns, createDesign, getDesign, updateDesign, deleteDesign,
  saveVersion, duplicateDesign
} = require('../controllers/designController');
const { protect } = require('../middleware/auth');

router.use(protect); // all design routes are protected

router.route('/').get(getDesigns).post(createDesign);
router.route('/:id').get(getDesign).put(updateDesign).delete(deleteDesign);
router.post('/:id/version', saveVersion);
router.post('/:id/duplicate', duplicateDesign);

module.exports = router;
