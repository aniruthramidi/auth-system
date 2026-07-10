import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import app from './app.js';
import config from './config/environment.js';
import logger from './config/logger.js';
import User from './models/user.model.js';
import Token from './models/token.model.js';

// In-Memory Database Stubs
const usersDB = [];
const tokensDB = [];

logger.info('🧪 Starting Mock DB Environment for offline development...');

// Mock Mongoose connection
mongoose.connect = async () => {
  logger.info('🟢 [MOCK] Connected to Mock In-Memory Database.');
  return mongoose;
};
mongoose.disconnect = async () => {
  logger.info('MongoDB [MOCK] disconnected.');
};
Object.defineProperty(mongoose.connection, 'readyState', {
  get: () => 1, // Connected
  configurable: true,
});

// Helper to convert plain object to mock mongoose document
const makeMockDoc = (data, modelName) => {
  const doc = {
    ...data,
    id: data._id.toString(),
    save: async function () {
      const idx = modelName === 'User' 
        ? usersDB.findIndex(u => u._id.toString() === this._id.toString())
        : tokensDB.findIndex(t => t._id.toString() === this._id.toString());
      if (idx !== -1) {
        const db = modelName === 'User' ? usersDB : tokensDB;
        db[idx] = { ...this };
      }
      return this;
    },
    deleteOne: async function () {
      const db = modelName === 'User' ? usersDB : tokensDB;
      const idx = db.findIndex(x => x._id.toString() === this._id.toString());
      if (idx !== -1) {
        db.splice(idx, 1);
      }
    }
  };

  if (modelName === 'User') {
    doc.comparePassword = async function (pw) {
      return bcrypt.compare(pw, this.password);
    };
  }

  // toJSON override simulation
  doc.toJSON = function () {
    const copy = { ...this };
    delete copy.password;
    delete copy.__v;
    delete copy.save;
    delete copy.deleteOne;
    delete copy.comparePassword;
    delete copy.toJSON;
    return copy;
  };

  return doc;
};

// Stub User Model Statics & Methods
User.isEmailTaken = async function (email, excludeUserId) {
  return usersDB.some(u => u.email === email && u._id.toString() !== excludeUserId?.toString());
};

User.create = async function (userBody) {
  const hashedPassword = await bcrypt.hash(userBody.password, 8);
  const user = {
    _id: new mongoose.Types.ObjectId(),
    name: userBody.name,
    email: userBody.email.toLowerCase(),
    password: hashedPassword,
    role: userBody.role || 'user',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  usersDB.push(user);
  return makeMockDoc(user, 'User');
};

User.findOne = async function (query) {
  if (query.email) {
    const user = usersDB.find(u => u.email === query.email.toLowerCase());
    return user ? makeMockDoc(user, 'User') : null;
  }
  return null;
};

User.findById = async function (id) {
  const user = usersDB.find(u => u._id.toString() === id.toString());
  return user ? makeMockDoc(user, 'User') : null;
};

// Stub Token Model Statics & Methods
Token.create = async function (tokenBody) {
  const token = {
    _id: new mongoose.Types.ObjectId(),
    token: tokenBody.token,
    user: tokenBody.user,
    type: tokenBody.type,
    expires: tokenBody.expires,
    blacklisted: tokenBody.blacklisted || false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  tokensDB.push(token);
  return makeMockDoc(token, 'Token');
};

Token.findOne = async function (query) {
  const token = tokensDB.find(t => 
    t.token === query.token &&
    t.type === query.type &&
    (!query.user || t.user.toString() === query.user.toString()) &&
    t.blacklisted === (query.blacklisted || false)
  );
  return token ? makeMockDoc(token, 'Token') : null;
};

// Start Express Application Listening
const server = app.listen(config.PORT, () => {
  logger.info(`🚀 Mock Auth Server running offline on http://localhost:${config.PORT}`);
  logger.info('This running server uses in-memory states. Ready for browser testing!');
});

// Setup graceful shutdown for mock server
const gracefulShutdown = () => {
  logger.warn('⚠️ SIGINT received. Shutting down mock server...');
  server.close(() => {
    logger.info('Mock server closed successfully.');
    process.exit(0);
  });
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);
