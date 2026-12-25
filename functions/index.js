'use strict';

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  createdAt: { type: Date, required: true, index: true },
}, { strict: false, collection: 'posts' });
const feedSchema = new mongoose.Schema({
  expiresAt: { type: Date, required: true },
}, { strict: false, collection: 'feeds' });

module.exports = async (jobRequest, context) => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) throw new Error('MONGO_URI is not configured for the cleanup job');

    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
    const Post = mongoose.models.Post || mongoose.model('Post', postSchema);
    const Feed = mongoose.models.Feed || mongoose.model('Feed', feedSchema);
    const expiresBefore = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [expiredFeed, expiredPosts] = await Promise.all([
      Feed.deleteMany({ expiresAt: { $lte: new Date() } }),
      Post.deleteMany({ createdAt: { $lte: expiresBefore } }),
    ]);
    console.log(`Expired post cleanup completed: ${expiredPosts.deletedCount} posts and ${expiredFeed.deletedCount} feed rows removed`);

    await mongoose.disconnect();
    context.closeWithSuccess();
  } catch (error) {
    console.error('Expired post cleanup failed:', error instanceof Error ? error.message : 'Unknown error');
    await mongoose.disconnect().catch(() => undefined);
    context.closeWithFailure();
  }
};
