class SensorData {
  constructor() {
    this.currentData = {
      pH: 0,
      turbidity: 0,
      temperature: 0,
      tds: 0,
      timestamp: new Date().toISOString(),
      source: 'waiting-node-red'
    };
    
    this.historicalData = [];
    this.maxHistoryPoints = 1000;
  }

  updateData(newData) {
    // Normaliser les clés (ph → pH)
    const normalizedData = {
      pH: newData.pH !== undefined ? newData.pH : newData.ph,
      turbidity: newData.turbidity,
      temperature: newData.temperature,
      tds: newData.tds,
      timestamp: newData.timestamp || new Date().toISOString(),
      source: newData.source || 'node-red' // Par défaut node-red
    };
    
    console.log('📊 Données mises à jour:', normalizedData);
    
    // Mettre à jour les données courantes
    this.currentData = normalizedData;
    
    // Ajouter à l'historique
    this.historicalData.push({ ...normalizedData });
    
    // Limiter la taille de l'historique
    if (this.historicalData.length > this.maxHistoryPoints) {
      this.historicalData = this.historicalData.slice(-this.maxHistoryPoints);
    }
  }

  getCurrentData() {
    return { ...this.currentData };
  }

  getHistoricalData(hours = 1, limit = 50) {
    const cutoffTime = new Date();
    cutoffTime.setHours(cutoffTime.getHours() - hours);
    
    let filteredData = this.historicalData.filter(
      data => new Date(data.timestamp) >= cutoffTime
    );
    
    // Limiter le nombre de résultats
    if (filteredData.length > limit) {
      filteredData = filteredData.slice(-limit);
    }
    
    return filteredData;
  }

  getStats(period = '24h') {
    const hours = period === '1h' ? 1 : period === '6h' ? 6 : 24;
    const historicalData = this.getHistoricalData(hours, 1000);
    
    if (historicalData.length === 0) {
      return {
        avg: {},
        min: {},
        max: {},
        count: 0
      };
    }
    
    const stats = {
      avg: {
        pH: 0,
        turbidity: 0,
        temperature: 0,
        tds: 0
      },
      min: {
        pH: Infinity,
        turbidity: Infinity,
        temperature: Infinity,
        tds: Infinity
      },
      max: {
        pH: -Infinity,
        turbidity: -Infinity,
        temperature: -Infinity,
        tds: -Infinity
      },
      count: historicalData.length
    };
    
    historicalData.forEach(data => {
      stats.avg.pH += data.pH;
      stats.avg.turbidity += data.turbidity;
      stats.avg.temperature += data.temperature;
      stats.avg.tds += data.tds;
      
      stats.min.pH = Math.min(stats.min.pH, data.pH);
      stats.min.turbidity = Math.min(stats.min.turbidity, data.turbidity);
      stats.min.temperature = Math.min(stats.min.temperature, data.temperature);
      stats.min.tds = Math.min(stats.min.tds, data.tds);
      
      stats.max.pH = Math.max(stats.max.pH, data.pH);
      stats.max.turbidity = Math.max(stats.max.turbidity, data.turbidity);
      stats.max.temperature = Math.max(stats.max.temperature, data.temperature);
      stats.max.tds = Math.max(stats.max.tds, data.tds);
    });
    
    // Calculer les moyennes
    stats.avg.pH /= historicalData.length;
    stats.avg.turbidity /= historicalData.length;
    stats.avg.temperature /= historicalData.length;
    stats.avg.tds /= historicalData.length;
    
    return stats;
  }
}

export default new SensorData();