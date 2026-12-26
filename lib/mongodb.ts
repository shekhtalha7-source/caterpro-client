
import { MongoClient, type Db } from "mongodb";

// Step 1: Read MongoDB URL from environment
const uri = process.env.MONGODB_URI;

// Step 2: Check MongoDB URL
if (!uri) {
  throw new Error("MONGODB_URI is missing in .env.local");
}

// Step 3: Global MongoDB client type
declare global {
  var _mongoClient: MongoClient | undefined;
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

// Step 4: Reuse MongoDB client during development
const client =
  globalThis._mongoClient ?? new MongoClient(uri);

globalThis._mongoClient = client;

// Step 5: Create connection promise
globalThis._mongoClientPromise ??= client.connect();

// Step 6: Select CaterPro database
export const db: Db = client.db(
  process.env.DB_NAME || "caterpro"
);

// Step 7: Export client
export { client };

// Step 8: Connect to database when needed
export async function connectToDatabase() {
  await globalThis._mongoClientPromise;
  return db;
}
