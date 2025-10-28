const express = require('express');
const router = express.Router();
const testsController = require('../controllers/testsController');

// === Admin: Test management ===
router.get('/', testsController.listTests);                          // GET /api/tests
router.post('/', testsController.createTest);                        // POST /api/tests
router.get('/:id/edit', testsController.getTestForEditing);          // GET /api/tests/:id/edit
router.put('/:id', testsController.updateTest);                      // PUT /api/tests/:id
router.delete('/:id', testsController.deleteTest);                   // DELETE /api/tests/:id

// === Admin: Instances and results ===
router.get('/instances', testsController.listTestInstances);     // GET /api/tests/:id/instances
router.get('/instances/:id', testsController.getTestAttemptDetails);  // GET /api/tests/instance/:id
router.patch('/instances/:id/score', testsController.assignScoreToAttempt); // POST /api/tests/instance/:id/score

// === Quick Link generation ===
router.post('/:id/generate-link', testsController.generateQuickLink); // POST /api/tests/:id/generate-link

// === Public access: taking the test ===
router.get('/take/:token', testsController.launchTestByToken);        // GET /api/tests/take/:token
router.post('/take/:token/validate', testsController.validateLaunchInfo); // POST /api/tests/take/:token/validate
router.post('/take/:token/start', testsController.startTestSession);  // POST /api/tests/take/:token/start
router.post('/take/:token/submit', testsController.submitAnswers);    // POST /api/tests/take/:token/submit

module.exports = router;
