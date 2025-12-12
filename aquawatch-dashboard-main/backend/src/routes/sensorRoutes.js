import express from 'express';
import SensorData from '../models/SensorData.js';

const router = express.Router();

// ==================== ROUTE POUR NODE-RED ====================
router.post('/sensors/data', async (req, res) => {
  try {
    const data = req.body;
    
    console.log('📡 [API] Données reçues de Node-RED:', data);
    
    // Normaliser les données (accepte "ph" ou "pH")
    const normalizedData = {
      pH: data.pH !== undefined ? data.pH : data.ph,
      turbidity: data.turbidity,
      temperature: data.temperature,
      tds: data.tds,
      timestamp: data.timestamp || new Date().toISOString(),
      source: 'node-red'
    };
    
    // Validation
    if (normalizedData.pH === undefined || 
        normalizedData.turbidity === undefined || 
        normalizedData.temperature === undefined || 
        normalizedData.tds === undefined) {
      console.error('❌ Données incomplètes:', normalizedData);
      return res.status(400).json({ 
        error: 'Données incomplètes',
        received: data,
        normalized: normalizedData
      });
    }
    
    // Mettre à jour les données
    SensorData.updateData(normalizedData);
    
    // Émettre via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.emit('sensorData', normalizedData);
      io.emit('nodeRedStatus', {
        connected: true,
        message: 'Connecté à Node-RED',
        lastUpdate: new Date().toISOString()
      });
      console.log('📤 [API] Données émises via WebSocket');
    }
    
    res.status(200).json({ 
      success: true, 
      message: 'Données Node-RED reçues et diffusées',
      data: normalizedData 
    });
    
  } catch (error) {
    console.error('❌ [API] Erreur dans /api/sensors/data:', error);
    res.status(500).json({ 
      error: error.message,
      details: 'Erreur interne du serveur' 
    });
  }
});

// ==================== AUTRES ROUTES ====================

// Route pour récupérer les dernières données
router.get('/sensors/latest', (req, res) => {
  try {
    const data = SensorData.getCurrentData();
    res.json(data);
  } catch (error) {
    res.status(500).json({
      error: 'Erreur lors de la récupération des données',
      details: error.message
    });
  }
});

// Route pour les données historiques
router.get('/sensors/history', (req, res) => {
  try {
    const { hours = 1, limit = 50 } = req.query;
    const data = SensorData.getHistoricalData(hours, limit);
    res.json(data);
  } catch (error) {
    res.status(500).json({
      error: 'Erreur lors de la récupération des données historiques',
      details: error.message
    });
  }
});

// Route pour tester l'envoi de données (manuel)
router.post('/sensors/test', (req, res) => {
  try {
    const testData = req.body || {
      pH: 7.5,
      turbidity: 50.0,
      temperature: 25.0,
      tds: 300.0,
      timestamp: new Date().toISOString(),
      source: 'test'
    };
    
    // Mettre à jour les données
    SensorData.updateData(testData);
    
    // Émettre via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.emit('sensorData', testData);
      io.emit('nodeRedStatus', {
        connected: false,
        message: 'Mode test manuel',
        lastUpdate: new Date().toISOString()
      });
    }
    
    res.json({ 
      success: true,
      message: 'Test manuel envoyé',
      data: testData 
    });
    
  } catch (error) {
    res.status(500).json({
      error: 'Erreur lors du test',
      details: error.message
    });
  }
});

// Route pour la santé du serveur
router.get('/health', (req, res) => {
  const historicalData = SensorData.getHistoricalData();
  const currentData = SensorData.getCurrentData();
  
  res.json({
    status: 'OK',
    message: 'Serveur AquaWatch - Mode Node-RED uniquement',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    dataPoints: historicalData.length,
    currentData: {
      ...currentData,
      age: Math.round((new Date() - new Date(currentData.timestamp)) / 1000) + 's'
    },
    nodeRed: {
      connected: currentData.source === 'node-red',
      lastUpdate: currentData.timestamp
    }
  });
});

export default router;