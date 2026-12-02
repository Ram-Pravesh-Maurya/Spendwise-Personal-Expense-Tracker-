const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging 30s
    });
    console.log(`[MongoDB Connected]: ${conn.connection.host}`);
  } catch (error) {
    console.error(`\n======================================================`);
    console.error(`[MongoDB Connection Error]: ${error.message}`);
    console.error(`Could not connect to MongoDB at: ${process.env.MONGO_URI}`);
    console.error(`------------------------------------------------------`);
    console.error(`TO FIX THIS:`);
    console.error(`1. If using Local MongoDB: Start the MongoDB service.`);
    console.error(`2. If using MongoDB Atlas (Recommended for cloud):`);
    console.error(`   Open backend/.env and replace MONGO_URI with your Atlas connection string:`);
    console.error(`   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/spendwise?retryWrites=true&w=majority`);
    console.error(`======================================================\n`);
    // Note: Do NOT process.exit(1) so Express server stays running and can report clear errors to the frontend
  }
};

module.exports = connectDB;
