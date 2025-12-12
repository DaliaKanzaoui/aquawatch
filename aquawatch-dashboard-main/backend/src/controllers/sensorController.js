import SensorData from '../models/SensorData.js';

// ==================== FONCTIONS EXISTANTES ====================

export const getLatestData = async (req, res) => {
  try {
    const data = SensorData.getCurrentData();
    res.json({
      ...data,
      source: data.source || 'node-red'
    });
  } catch (error) {
    res.status(500).json({
      error: 'Erreur lors de la récupération des données',
      details: error.message
    });
  }
};

export const getHistoricalData = async (req, res) => {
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
};

export const getStats = async (req, res) => {
  try {
    const { period = '24h' } = req.query;
    const stats = SensorData.getStats(period);
    
    res.json({
      ...stats,
      source: 'node-red',
      period: period
    });
  } catch (error) {
    res.status(500).json({
      error: 'Erreur lors du calcul des statistiques',
      details: error.message
    });
  }
};

// ==================== NOUVELLE FONCTION POUR NODE-RED ====================

export const receiveNodeRedData = async (req, res) => {
  try {
    console.log('📡 Données reçues de Node-RED:', req.body);
    
    const nodeRedData = req.body;
    
    const sensorData = {
      pH: nodeRedData.ph,
      turbidity: nodeRedData.turbidity,
      temperature: nodeRedData.temperature,
      tds: nodeRedData.tds,
      timestamp: new Date().toISOString(),
      source: 'node-red'
    };

    // Validation
    if (!sensorData.pH || !sensorData.turbidity || !sensorData.temperature || !sensorData.tds) {
      return res.status(400).json({
        error: 'Données incomplètes de Node-RED',
        received: nodeRedData
      });
    }

    // Mettre à jour le modèle
    SensorData.updateData(sensorData);

    // Émettre via WebSocket
    if (req.app.get('io')) {
      req.app.get('io').emit('sensorData', sensorData);
      req.app.get('io').emit('nodeRedStatus', {
        connected: true,
        message: 'Connecté à Node-RED',
        lastUpdate: new Date().toISOString()
      });
    }

    console.log('✅ Données Node-RED traitées');
    
    res.status(200).json({
      status: 'success',
      message: 'Données reçues de Node-RED'
    });

  } catch (error) {
    console.error('❌ Erreur traitement Node-RED:', error);
    res.status(500).json({
      error: 'Erreur interne'
    });
  }
};

// ==================== FONCTION HEALTH MANQUANTE ====================

export const getHealth = (req, res) => {
  const historicalData = SensorData.getHistoricalData();
  
  res.json({
    status: 'OK',
    message: 'Serveur AquaWatch avec Node-RED',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    dataPoints: historicalData.length,
    nodeRed: {
      connected: historicalData.length > 0 && historicalData[historicalData.length - 1].source === 'node-red'
    }
  });
};