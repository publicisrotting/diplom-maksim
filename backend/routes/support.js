const router = require('express').Router();
const User = require('../models/User');
const SupportTicket = require('../models/SupportTicket');
const { verifyToken } = require('../middleware/verifyToken');
const fetch = require('node-fetch');

// Simple in-memory rate limiting
// Map<userId, { count: number, startTime: number }>
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 5; // 5 requests per minute

// AI CHAT
router.post('/ai-chat', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const currentTime = Date.now();

    // Rate Limiting Logic
    if (rateLimitMap.has(userId)) {
      const userData = rateLimitMap.get(userId);
      
      if (currentTime - userData.startTime < RATE_LIMIT_WINDOW) {
        if (userData.count >= MAX_REQUESTS) {
          return res.status(429).json({ 
            message: 'Too many requests. Please wait a minute before sending more messages.' 
          });
        }
        userData.count += 1;
      } else {
        // Reset window
        userData.count = 1;
        userData.startTime = currentTime;
      }
    } else {
      rateLimitMap.set(userId, { count: 1, startTime: currentTime });
    }

    const { message } = req.body;
    
    // MOCK AI RESPONSE (If no key or for demo)
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'mock_key') {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate delay
      return res.status(200).json({ 
        reply: `[DEMO AI] Це демонстраційна відповідь. Ви запитали: "${message}". Для реальної роботи потрібен OpenAI API Key.` 
      });
    }
    
    // Call OpenAI API with timeout and robust fallback
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    let response;
    try {
      response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a helpful support assistant for a drone delivery service called SkyDrop. Answer concisely and helpfully in the same language as the user\'s message. If you cannot help, advise the user to click the "Operator" button to create a support ticket.' },
            { role: 'user', content: message }
          ]
        }),
        signal: controller.signal
      });
    } catch (fetchErr) {
      clearTimeout(timeout);
      return res.status(200).json({ 
        reply: `Вибачте, зараз AI недоступний. Ваше питання: "${message}". Оператор вже попереджений — натисніть "Оператор", щоб створити звернення.`
      });
    }
    clearTimeout(timeout);

    const data = await response.json();
    
    if (!response.ok) {
      console.error('OpenAI API Error:', data);
      return res.status(200).json({ 
        reply: `Поки що не можу відповісти. Ваше питання: "${message}". Будь ласка, натисніть "Оператор" для звернення до служби підтримки.` 
      });
    }
    
    if (data.choices && data.choices.length > 0) {
      res.status(200).json({ reply: data.choices[0].message.content });
    } else {
      console.error('No choices in OpenAI response:', data);
      return res.status(200).json({ 
        reply: `Поки що немає відповіді. Ваше питання: "${message}". Зв’яжіться з оператором через відповідну кнопку.` 
      });
    }

  } catch (err) {
    console.error(err);
    return res.status(200).json({ 
      reply: `Сталася помилка під час обробки запиту: "${req.body?.message || ''}". Спробуйте пізніше або зверніться до оператора.`
    });
  }
});

// GET ALL TICKETS (Admin sees all, User sees theirs)
router.get('/tickets', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    let tickets;

    if (user.role === 'admin' || user.role === 'owner') {
      tickets = await SupportTicket.find().populate('userId', 'fullName email').sort({ updatedAt: -1 });
    } else {
      tickets = await SupportTicket.find({ userId: req.user.id }).populate('userId', 'fullName email').sort({ updatedAt: -1 });
    }

    res.status(200).json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tickets', error: err });
  }
});

// CREATE TICKET
router.post('/tickets', verifyToken, async (req, res) => {
  try {
    const { subject, message, history } = req.body;
    
    let ticketMessages = [];
    
    if (history && Array.isArray(history)) {
      ticketMessages = history.map(msg => ({
        sender: msg.sender,
        content: msg.content,
        timestamp: msg.timestamp || new Date()
      }));
    } else {
      ticketMessages = [{
        sender: 'user',
        content: message
      }];
    }

    const newTicket = new SupportTicket({
      userId: req.user.id,
      subject,
      messages: ticketMessages
    });

    const savedTicket = await newTicket.save();
    res.status(201).json(savedTicket);
  } catch (err) {
    res.status(500).json({ message: 'Error creating ticket', error: err });
  }
});

// ADD MESSAGE TO TICKET
router.post('/tickets/:id/messages', verifyToken, async (req, res) => {
  try {
    const ticket = await SupportTicket.findById(req.params.id);
    
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Check permissions
    const user = await User.findById(req.user.id);
    if (user.role !== 'admin' && user.role !== 'owner' && ticket.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { content } = req.body;
    
    const newMessage = {
      sender: (user.role === 'admin' || user.role === 'owner') ? 'admin' : 'user',
      content,
      timestamp: new Date()
    };

    ticket.messages.push(newMessage);
    ticket.status = (user.role === 'admin' || user.role === 'owner') ? 'answered' : 'open';
    ticket.updatedAt = new Date(); // Update timestamp

    const updatedTicket = await ticket.save();

    // Create notification for user if admin replied
    if (newMessage.sender === 'admin' && user.role !== 'user') {
      // Only if the one replying is NOT the ticket owner (which is implied by 'admin' check above but let's be safe)
      // Actually, newMessage.sender is calculated based on user role.
      // If admin replies, we want to notify the user who owns the ticket.
      
      const newNotification = new Notification({
        userId: ticket.userId,
        title: 'Нова відповідь у підтримці',
        message: `Адміністратор відповів на ваш запит: "${ticket.subject}"`,
        type: 'info'
      });
      await newNotification.save();
    }

    res.status(200).json(updatedTicket);
  } catch (err) {
    res.status(500).json({ message: 'Error adding message', error: err });
  }
});

// UPDATE TICKET STATUS
router.put('/tickets/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const ticket = await SupportTicket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const user = await User.findById(req.user.id);
    if (user.role !== 'admin' && user.role !== 'owner') {
      return res.status(403).json({ message: 'Access denied' });
    }

    ticket.status = status;
    ticket.updatedAt = new Date();
    
    const updatedTicket = await ticket.save();
    res.status(200).json(updatedTicket);
  } catch (err) {
    res.status(500).json({ message: 'Error updating ticket status', error: err });
  }
});

module.exports = router;
