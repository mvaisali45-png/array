const express = require('express');
const { MongoClient, ObjectId } = require('mongodb'); // ✅ all lowercase

const app = express();
app.use(express.json());

// ✅ MongoDB Atlas Connection String (replace <username> and <password>)
const uri = "mongodb+srv://user:user1234@cluster0.fjya2qe.mongodb.net/";
const client = new MongoClient(uri);

let friendsCollection;

// ✅ Connect to MongoDB
async function connectDB() {
  try {
    await client.connect();
    console.log("✅ Connected to MongoDB Atlas successfully!");

    const db = client.db("friendsDB"); // Database name
    friendsCollection = db.collection("friends"); // Collection name

    // ✅ Optional: Insert your sample data only once (if collection empty)
    const count = await friendsCollection.countDocuments();
    if (count === 0) {
      const sampleFriends = [
        { name: 'Thirka', email: 'thirka@gmail.com' },
        { name: 'Barkavi', email: 'barkavi@gmail.com' },
        { name: 'Vaisali', email: 'vaisali@gmail.com' },
        { name: 'Ranjani', email: 'ranjani@gmail.com' },
      ];
      await friendsCollection.insertMany(sampleFriends);
      console.log("🌱 Sample friends added to MongoDB!");
    }

  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
  }
}
connectDB();

// ✅ Helper functions
function isValidName(name) {
  const nameRegex = /^[A-Za-z\s]+$/;
  return nameRegex.test(name);
}
function hasAtSymbol(email) {
  return typeof email === 'string' && email.includes('@');
}

// ✅ GET: Display all friends
app.get('/friends', async (req, res) => {
  try {
    const friends = await friendsCollection.find().toArray();
    res.status(200).json({
      message: "List of friends",
      friends
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching friends", error });
  }
});

// ✅ POST: Add a new friend
app.post('/friends', async (req, res) => {
  const { name, email } = req.body;

  if (!name || !isValidName(name)) {
    return res.status(400).json({ message: "Invalid name" });
  }
  if (!email || !hasAtSymbol(email)) {
    return res.status(400).json({ message: "Invalid email" });
  }

  try {
    await friendsCollection.insertOne({ name, email });
    const friends = await friendsCollection.find().toArray();
    res.status(201).json({ message: "Friend added successfully", friends });
  } catch (error) {
    res.status(500).json({ message: "Error adding friend", error });
  }
});

// ✅ PUT: Update a friend by name
app.put('/friends/:oldName', async (req, res) => {
  const oldName = req.params.oldName;
  const { name: newName, email: newEmail } = req.body;

  const updateData = {};
  if (newName) updateData.name = newName.trim();
  if (newEmail) updateData.email = newEmail.trim();

  try {
    const result = await friendsCollection.updateOne(
      { name: oldName },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Friend not found" });
    }

    const friends = await friendsCollection.find().toArray();
    res.status(200).json({ message: "Friend updated successfully", friends });
  } catch (error) {
    res.status(500).json({ message: "Error updating friend", error });
  }
});

// ✅ DELETE: Remove a friend
app.delete('/friends/:name', async (req, res) => {
  const name = req.params.name;

  try {
    const result = await friendsCollection.deleteOne({ name });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Friend not found" });
    }

    const friends = await friendsCollection.find().toArray();
    res.status(200).json({ message: "Friend deleted successfully", friends });
  } catch (error) {
    res.status(500).json({ message: "Error deleting friend", error });
  }
});

// ✅ Start server
const PORT = 5001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
