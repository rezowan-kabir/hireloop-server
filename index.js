import express from 'express'
import cors from 'cors'
import { MongoClient, ObjectId } from "mongodb";
import 'dotenv/config'


//
// app
const app = express()
const port = process.env.PORT || 5000;

// middleware
app.use(express.json());
app.use(cors());

//MongoDb connection
const client = new MongoClient(process.env.MONGODB_CONNECTION_URL);
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}
const connectedClient = await connectToMongoDB()
const database = connectedClient.db('hireloopdb')
const users = database.collection('user')
const jobs = database.collection('jobs')


app.get('/users', async(req, res) =>{
    const cursor = users.find({});
    const result = await cursor.toArray();
    res.send(result)
})

app.get ('/',(req, res)=>{
    res.send('Hire loop is looping');
})

//jobs related apis
app.get('/jobs', async(req, res) =>{
    const cursor = jobs.find({});
    const result = await cursor.toArray();
    res.send(result)
})

app.post('/jobs', async(req, res) =>{
  const job = req.body;
  const result = await jobs.insertOne(job);
  res.send(result);
})


//Delete operation 

app.delete("/jobs/:id", async (req, res) => {
  const id = req.params.id;

  if (!ObjectId.isValid(id)) {
    return res.status(400).send({ message: "Invalid job ID" });
  }

  try {
    const query = { _id: new ObjectId(id) };
    const result = await jobs.deleteOne(query);
    res.send(result);
  } catch (err) {
    console.error("Failed to delete job:", err);
    res.status(500).send({ message: "Failed to delete job" });
  }
});


app.listen(port,()=>{
    console.log(`hire loop is running on port ${port}`)
})