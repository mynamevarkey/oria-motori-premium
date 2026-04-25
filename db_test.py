import os
from pymongo.mongo_client import MongoClient
from pymongo.server_api import ServerApi

# Replace the uri string with your MongoDB deployment's connection string.
uri = "mongodb+srv://varkeydenny11_db_user:UmX5LHgEHuH6vYaJ@cluster0.egxjx5g.mongodb.net/?appName=Cluster0"

# Create a new client and connect to the server
client = MongoClient(uri, server_api=ServerApi('1'))

def test_connection():
    try:
        # Send a ping to confirm a successful connection
        client.admin.command('ping')
        print("Pinged your deployment. You successfully connected to MongoDB!")
        
        # Optional: Print available databases
        print("Available databases:", client.list_database_names())
        
    except Exception as e:
        print("Failed to connect to MongoDB. Error:", e)

if __name__ == "__main__":
    test_connection()
