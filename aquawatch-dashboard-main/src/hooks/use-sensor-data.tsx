import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

export interface SensorData {
  pH: number;
  turbidity: number;
  temperature: number;
  tds: number;
  timestamp: string;
}

export const useSensorData = () => {
  const [currentData, setCurrentData] = useState<SensorData>({
    pH: 7.35,
    turbidity: 45,
    temperature: 23.5,
    tds: 290,
    timestamp: new Date().toISOString()
  });
  
  const [historicalData, setHistoricalData] = useState<SensorData[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Connexion WebSocket pour les données en temps réel
  useEffect(() => {
    const newSocket = io('http://localhost:3001', {
      transports: ['websocket', 'polling']
    });
    
    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('✅ Connecté au serveur WebSocket');
    });
    
    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('❌ Déconnecté du serveur WebSocket');
    });
    
    newSocket.on('sensorData', (data: SensorData) => {
      console.log('📡 Données reçues:', data);
      setCurrentData(data);
      
      // Ajouter aux données historiques
      setHistoricalData(prev => {
        const newData = [...prev, data];
        return newData.slice(-50);
      });
    });
    
    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  // Charger les données historiques au démarrage
  useEffect(() => {
    const fetchHistoricalData = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/sensors/historical?hours=24&limit=50');
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data: SensorData[] = await response.json();
        
        // Vérifier que c'est bien un tableau
        if (Array.isArray(data)) {
          setHistoricalData(data);
          console.log('📊 Données historiques chargées:', data.length, 'points');
        } else {
          console.error('❌ Format de données invalide:', data);
          setHistoricalData([]);
        }
      } catch (error) {
        console.error('❌ Erreur lors du chargement des données historiques:', error);
        setHistoricalData([]);
      }
    };

    fetchHistoricalData();
  }, []);

  return {
    currentData,
    historicalData,
    isConnected,
    socket
  };
};