from pytz import utc
from flask import json
from flask_socketio import SocketIO
from flask import Flask, session
from flask_session import Session
from routes import create_blueprint  # Import directly from the routes module
from flask_pymongo import PyMongo
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime, timedelta

database = 'db'
app = Flask(__name__)
app.config["MONGO_URI"] = "mongodb+srv://usuario:senha@cluster0.4mdw162.mongodb.net/"+database+"?retryWrites=true&w=majority"
mongo = PyMongo(app)
database = mongo.db

app.config['SECRET_KEY'] = b'_7#y2L"F4Q8z\n\xec]/'
app.config['SESSION_TYPE'] = 'filesystem'
app.config['SESSION_FILE_DIR'] = './.flask_session/'
Session(app)

socketio = SocketIO(app, manage_session=False, cors_allowed_origins="*", async_mode='threading', logger=True, engineio_logger=True)

tasks_bp = create_blueprint(socketio, database)  # Pass 'db' to create_blueprint function
app.register_blueprint(tasks_bp, url_prefix='/')

def clear_completed_tasks():
    print("clear_completed_tasks is running")
    with app.app_context(), app.test_request_context():
        # Mark all tasks as not completed
        database.tasks.update_many({}, {"$set": {"completed": False}})
        print("seto tudo false")

        tasks_cursor = database.tasks.find()
        tasks = list(tasks_cursor)

        # Convert ObjectId to string for each task
        for task in tasks:
            task['_id'] = str(task['_id'])

        # Emit the updated task list to the client
        socketio.emit('update_tasks', tasks, namespace='/')


# Schedule the clear_completed_tasks() function to run every minute
scheduler = BackgroundScheduler(timezone=utc)
scheduler.add_job(clear_completed_tasks, 'interval', days=1)
scheduler.start()

if __name__ == "__main__":
    try:
        socketio.run(app, debug=True, host='0.0.0.0', port=5000, use_reloader=False, allow_unsafe_werkzeug=True)
    except Exception as e:
        print(f"An error occurred: {e}")
