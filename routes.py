from flask import request, redirect, make_response, Blueprint, render_template
from flask_socketio import emit
from bson import ObjectId

def create_blueprint(socketio, db):
    tasks_bp = Blueprint('tasks', __name__)

    def fetch_tasks_from_db():
        """Retorna uma lista de tarefas do banco de dados, convertendo o ObjectId para string."""
        tasks_cursor = db.tasks.find()
        tasks = list(tasks_cursor)

        def sort_tasks(task):
            if not task.get('date'):
                return (1, )
            return (0, task['date'])

        tasks.sort(key=sort_tasks)

        for task in tasks:
            task['_id'] = str(task['_id'])

        return tasks
    @tasks_bp.route('/', methods=['GET', 'POST'])
    def index():
        if request.method == 'POST':
            task_data = {
                "task": request.form.get('task'),
                "completed": False,
                "category": request.form.get('category'),
                "date": request.form.get('date')
            }
            db.tasks.insert_one(task_data)
            tasks = fetch_tasks_from_db()
            # Atualiza a lista de tarefas para todos os clientes conectados
            socketio.emit('update_tasks', tasks, namespace='/')

        return render_template('index.html', tasks=fetch_tasks_from_db())

    @socketio.on('remove_task')
    def remove_task(data):
        try:
            task_id = ObjectId(data['task_id'])
            db.tasks.delete_one({"_id": task_id})
            tasks = fetch_tasks_from_db()
            # Atualiza a lista de tarefas para todos os clientes conectados
            socketio.emit('update_tasks', tasks, namespace='/')
        except Exception as e:
            print(f"Erro ao remover a tarefa: {e}")
            emit('mark_task_completed', {'error': str(e)}, callback=True)

    @socketio.on('mark_task_completed')
    def mark_task_completed(data):
        try:
            task_id = ObjectId(data['task_id'])
            task = db.tasks.find_one({"_id": task_id})
            if task:
                db.tasks.update_one({"_id": task_id}, {"$set": {"completed": data['completed']}})
                tasks = fetch_tasks_from_db()
                # Atualiza a lista de tarefas para todos os clientes conectados
                socketio.emit('update_tasks', tasks, namespace='/')
                emit('mark_task_completed', {'error': None}, callback=True)
        except Exception as e:
            print(f"Erro ao marcar tarefa como concluída: {e}")
            emit('mark_task_completed', {'error': str(e)}, callback=True)

    return tasks_bp
