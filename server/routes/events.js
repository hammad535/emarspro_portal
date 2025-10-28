// routes/events.js

const express = require('express');
const router = express.Router();
const eventsController = require('../controllers/eventsController');

// ── Events ────────────────
router.get('/new', eventsController.getNewEventsSince);
router.get('/', eventsController.listEvents);
router.get('/:id', eventsController.getEventById);
router.post('/', eventsController.createEvent);
router.put('/:id', eventsController.updateEvent);
router.delete('/:id', eventsController.deleteEvent);

// ── Reminders ─────────────
router.get('/:id/reminders', eventsController.listReminders);
router.post('/:id/reminders', eventsController.createReminder);
router.delete('/:id/reminders/:rid', eventsController.deleteReminder);



module.exports = router;
