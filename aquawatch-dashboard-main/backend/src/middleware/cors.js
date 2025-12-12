import cors from 'cors';

const corsOptions = {
  origin: process.env.FRONTEND_URLS?.split(',') || [
    "http://localhost:5173", 
    "http://localhost:8080"
  ],
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
  optionsSuccessStatus: 200
};

export default cors(corsOptions);