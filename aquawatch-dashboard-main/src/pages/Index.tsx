import { useState, useEffect } from 'react';
import Header from "@/components/Header";
import SensorCard from "@/components/SensorCard";
import CircularGauge from "@/components/CircularGauge";
import HorizontalBar from "@/components/HorizontalBar";
import DataChart from "@/components/DataChart";
import DataTable from "@/components/DataTable";
import { Droplet, Waves, Thermometer, FlaskConical, Wifi, WifiOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSensorData, type SensorData } from "@/hooks/use-sensor-data";
import { Badge } from "@/components/ui/badge";

const Index = () => {
  const { currentData, historicalData, isConnected } = useSensorData();

  const getpHStatus = (pH: number) => {
    if (pH < 6.5) return "danger";
    if (pH > 8.5) return "warning";
    if (pH >= 7 && pH <= 7.5) return "excellent";
    return "good";
  };

  const getTurbidityStatus = (turbidity: number) => {
    if (turbidity < 50) return "excellent";
    if (turbidity < 100) return "good";
    if (turbidity < 300) return "warning";
    return "danger";
  };

  const getTemperatureStatus = (temp: number) => {
    if (temp < 10) return "danger";
    if (temp < 15) return "warning";
    if (temp > 25) return "warning";
    if (temp > 30) return "danger";
    return temp >= 18 && temp <= 22 ? "excellent" : "good";
  };

  const getTDSStatus = (tds: number) => {
    if (tds < 300) return "excellent";
    if (tds < 600) return "good";
    if (tds < 900) return "warning";
    return "danger";
  };

  const formatHistoricalData = (data: SensorData[]) => {
    return data.map(item => ({
      time: new Date(item.timestamp).toLocaleTimeString("fr-FR", { 
        hour: "2-digit", 
        minute: "2-digit" 
      }),
      pH: item.pH,
      turbidity: item.turbidity,
      temperature: item.temperature,
      tds: item.tds,
    }));
  };

  const tableData = historicalData.slice(-5).map(d => ({
    timestamp: new Date(d.timestamp).toLocaleTimeString("fr-FR", { 
      hour: "2-digit", 
      minute: "2-digit" 
    }),
    pH: d.pH || 0,
    turbidity: d.turbidity || 0,
    temperature: d.temperature || 0,
    tds: d.tds || 0,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-ocean-light/10">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Statut de connexion */}
        <div className="flex justify-end">
          <Badge variant={isConnected ? "default" : "destructive"} className="gap-2">
            {isConnected ? <Wifi size={16} /> : <WifiOff size={16} />}
            {isConnected ? "Connecté en temps réel" : "Hors ligne"}
          </Badge>
        </div>

        {/* Real-time Sensors Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6 text-foreground">
            Vue en Temps Réel
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SensorCard
              title="pH"
              value={currentData.pH}
              unit="pH"
              icon={<Droplet />}
              status={getpHStatus(currentData.pH)}
              lastUpdate={new Date(currentData.timestamp).toLocaleTimeString("fr-FR")}
            >
              <CircularGauge
                value={currentData.pH}
                min={0}
                max={14}
                status={getpHStatus(currentData.pH)}
              />
            </SensorCard>

            <SensorCard
              title="Turbidité"
              value={currentData.turbidity}
              unit="NTU"
              icon={<Waves />}
              status={getTurbidityStatus(currentData.turbidity)}
              lastUpdate={new Date(currentData.timestamp).toLocaleTimeString("fr-FR")}
            >
              <HorizontalBar
                value={currentData.turbidity}
                min={0}
                max={400}
                status={getTurbidityStatus(currentData.turbidity)}
              />
            </SensorCard>

            <SensorCard
              title="Température"
              value={currentData.temperature}
              unit="°C"
              icon={<Thermometer />}
              status={getTemperatureStatus(currentData.temperature)}
              lastUpdate={new Date(currentData.timestamp).toLocaleTimeString("fr-FR")}
            >
              <HorizontalBar
                value={currentData.temperature}
                min={0}
                max={40}
                status={getTemperatureStatus(currentData.temperature)}
              />
            </SensorCard>

            <SensorCard
              title="TDS"
              value={currentData.tds}
              unit="ppm"
              icon={<FlaskConical />}
              status={getTDSStatus(currentData.tds)}
              lastUpdate={new Date(currentData.timestamp).toLocaleTimeString("fr-FR")}
            >
              <CircularGauge
                value={currentData.tds}
                min={0}
                max={1000}
                status={getTDSStatus(currentData.tds)}
              />
            </SensorCard>
          </div>
        </section>

        {/* Charts Section */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle>Graphiques Dynamiques</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="all">Tous</TabsTrigger>
                  <TabsTrigger value="ph">pH</TabsTrigger>
                  <TabsTrigger value="turbidity">Turbidité</TabsTrigger>
                  <TabsTrigger value="temperature">Température</TabsTrigger>
                  <TabsTrigger value="tds">TDS</TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="pt-4">
                  <DataChart
                    data={formatHistoricalData(historicalData)}
                    lines={[
                      { key: "pH", name: "pH", color: "hsl(var(--primary))" },
                      { key: "turbidity", name: "Turbidité (NTU)", color: "hsl(var(--secondary))" },
                      { key: "temperature", name: "Température (°C)", color: "hsl(var(--accent))" },
                      { key: "tds", name: "TDS (ppm)", color: "hsl(var(--status-warning))" },
                    ]}
                  />
                </TabsContent>
                
                <TabsContent value="ph" className="pt-4">
                  <DataChart
                    data={formatHistoricalData(historicalData)}
                    lines={[{ key: "pH", name: "pH", color: "hsl(var(--primary))" }]}
                  />
                </TabsContent>
                
                <TabsContent value="turbidity" className="pt-4">
                  <DataChart
                    data={formatHistoricalData(historicalData)}
                    lines={[{ key: "turbidity", name: "Turbidité (NTU)", color: "hsl(var(--secondary))" }]}
                  />
                </TabsContent>
                
                <TabsContent value="temperature" className="pt-4">
                  <DataChart
                    data={formatHistoricalData(historicalData)}
                    lines={[{ key: "temperature", name: "Température (°C)", color: "hsl(var(--accent))" }]}
                  />
                </TabsContent>
                
                <TabsContent value="tds" className="pt-4">
                  <DataChart
                    data={formatHistoricalData(historicalData)}
                    lines={[{ key: "tds", name: "TDS (ppm)", color: "hsl(var(--status-warning))" }]}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </section>

        {/* Data Table Section */}
        <section>
          <Card>
            <CardHeader>
              <CardTitle>Données Détaillées (5 dernières mesures)</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable data={tableData} />
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
};

export default Index;