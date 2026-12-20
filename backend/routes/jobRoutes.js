const express = require('express');
const {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  createJobValidation,
  updateJobValidation,
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Every job route requires a valid JWT
router.use(protect);

router.route('/').get(getJobs).post(createJobValidation, createJob);

router
  .route('/:id')
  .get(getJobById)
  .put(updateJobValidation, updateJob)
  .delete(deleteJob);

module.exports = router;
