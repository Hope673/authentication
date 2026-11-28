const mongoose = require('mongoose');

const connectDB = async (uri) => {
    if (!uri) throw new Error('MONGODB_URI is not set');
    await mongoose.connect(uri);
    console.log('MongoDB connected');
}

module.exports = connectDB