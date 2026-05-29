import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const connStr = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/yurtimiz';
    const conn = await mongoose.connect(connStr);
    console.log(`\x1b[32m[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}\x1b[0m`);
  } catch (error) {
    console.error(`\x1b[31m[MongoDB] Connection error: ${error.message}\x1b[0m`);
    console.error('Please make sure MongoDB is running locally or specify a valid MONGODB_URI in the backend/.env file.');
    process.exit(1);
  }
};

export default connectDB;
