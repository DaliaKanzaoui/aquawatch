import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

// Charger les variables d'environnement
dotenv.config();

// Import des modules
import corsMiddleware from './middleware/cors.js';
import sensorRoutes from './routes/sensorRoutes.js';
import SensorData from './models/SensorData.js';

// Initialiser Express et Socket.io
const app = express();
const server = createServer(app);

// Configuration Socket.io
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:8080"],
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(corsMiddleware);
app.use(express.json());

// Stocker io pour les controllers
app.set('io', io);

// Routes API
app.use('/api', sensorRoutes);

// ==================== INITIALISATION DES DONNÉES ====================

const initializeDataService = (io) => {
  console.log(' Service de données démarré - Mode Node-RED uniquement');
  
  // Données initiales (attente Node-RED)
  const initialData = {
    pH: 0,
    turbidity: 0,
    temperature: 0,
    tds: 0,
    timestamp: new Date().toISOString(),
    source: 'waiting-node-red'
  };
  SensorData.updateData(initialData);
  
  // Émettre l'état initial
  if (io) {
    io.emit('sensorData', initialData);
    io.emit('nodeRedStatus', {
      connected: false,
      message: 'En attente des données Node-RED',
      lastUpdate: new Date().toISOString()
    });
  }
  
  // Nettoyer les vieilles données toutes les 5 minutes
  setInterval(() => {
    const currentData = SensorData.getCurrentData();
    // Si aucune donnée Node-RED depuis plus de 5 minutes
    if (currentData.source !== 'node-red' && 
        (new Date() - new Date(currentData.timestamp)) > 300000) {
      
      const resetData = {
        pH: 0,
        turbidity: 0,
        temperature: 0,
        tds: 0,
        timestamp: new Date().toISOString(),
        source: 'waiting-node-red'
      };
      SensorData.updateData(resetData);
      
      if (io) {
        io.emit('sensorData', resetData);
        io.emit('nodeRedStatus', {
          connected: false,
          message: 'En attente des données Node-RED',
          lastUpdate: new Date().toISOString()
        });
      }
    }
  }, 300000); // 5 minutes
};

// ==================== WEBSOCKET ====================

io.on('connection', (socket) => {
  console.log('🔌 Client connecté:', socket.id);
  
  // Envoyer les données actuelles
  const currentData = SensorData.getCurrentData();
  socket.emit('sensorData', currentData);
  socket.emit('nodeRedStatus', { 
    connected: currentData.source === 'node-red',
    lastUpdate: currentData.timestamp
  });
  
  socket.on('disconnect', () => {
    console.log(' Client déconnecté:', socket.id);
  });
});

// ==================== DÉMARRAGE SERVICES ====================

initializeDataService(io);

// ==================== DÉMARRAGE SERVEUR ====================

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(' SERVEUR AQUAWATCH - NODE-RED UNIQUEMENT');
  console.log('='.repeat(60));
  console.log(` Port: ${PORT}`);
  console.log(` Node-RED: http://localhost:1880`);
  console.log(` Frontends: http://localhost:5173, http://localhost:8080`);
  console.log('');
  console.log(' MODE: Attente exclusive des données Node-RED');
  console.log('    Aucune simulation générée');
  console.log('    Seules les données Node-RED sont acceptées');
  console.log('');
  console.log(' API: http://localhost:' + PORT + '/api');
  console.log(' WebSocket: http://localhost:' + PORT);
  console.log('='.repeat(60));
});