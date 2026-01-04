// Conectar ao servidor e ouvir eventos usando Socket.io
const socket = io.connect('http://' + document.domain + ':' + location.port);

// Configurar listeners para eventos de conexão e reconexão
socket.on('connect', () => {
    console.log('Conexão estabelecida com o servidor.');
});

socket.on('connect_error', error => {
    console.error('Erro de conexão:', error.message);
});

socket.on('connect_failed', error => {
    console.error('Falha na conexão:', error);
});

socket.on('reconnecting', attemptNumber => {
    console.log('Tentativa de reconexão número:', attemptNumber);
});

socket.on('reconnect', attemptNumber => {
    console.log('Reconexão bem-sucedida após', attemptNumber, 'tentativas.');
});

socket.on('reconnect_failed', () => {
    console.error('Falha na reconexão. Tentativas esgotadas.');
});

socket.on('error', error => {
    console.error('Erro de Socket.IO:', error.message);
});

// Listener para receber a lista de tarefas atualizada do servidor
socket.on('update_tasks', tasks => {
    console.log('Tarefas atualizadas pelo servidor:', tasks);
    atualizarPagina(tasks); // Chama a função para atualizar a página com as tarefas recebidas
});

// Função para marcar uma tarefa como concluída e emitir evento
function marcarTarefaComoConcluida(taskId, completed) {
    console.log('mark_task_completed enviado');
    socket.emit('mark_task_completed', { task_id: taskId, completed: completed });
}

// Função para remover uma tarefa e emitir evento
function removerTarefa(taskId) {
    console.log('remove_task enviado');
    socket.emit('remove_task', { task_id: taskId });
}

// Configurar listeners para botões de remover
const botoesRemover = document.getElementsByClassName('btn-remove');
for (let botao of botoesRemover) {
    botao.addEventListener('click', function(event) {
        event.preventDefault();
        const taskId = this.getAttribute('data-task-id');
        removerTarefa(taskId); // Chama a função para remover a tarefa
    });
}

// Configurar listeners para checkboxes
const caixasSelecao = document.getElementsByClassName('custom-control-input');
for (let caixa of caixasSelecao) {
    caixa.addEventListener('change', function() {
        const taskId = this.getAttribute('data-task-id');
        const tarefaConcluida = this.checked;
        marcarTarefaComoConcluida(taskId, tarefaConcluida); // Chama a função para marcar tarefa como concluída
    });
}

// Função para formatar a data no formato dd/mm/yyyy
function formatarData(data) {
    const partes = data.split('-');
    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return data;
}

// Função para atualizar a lista de tarefas na página
function atualizarPagina(tarefas) {
    const listaTarefasTrabalho = document.getElementById('tasks-list-work');
    const listaTarefasPessoal = document.getElementById('tasks-list-personal');

    listaTarefasTrabalho.innerHTML = '';
    listaTarefasPessoal.innerHTML = '';

    // Organizar tarefas por data, com aquelas sem data por último
    tarefas.sort((a, b) => {
        if (!a.date && !b.date) return 0; // Ambas não têm data
        if (!a.date) return 1; // A não tem data, colocar no final
        if (!b.date) return -1; // B não tem data, colocar no final
        return new Date(a.date) - new Date(b.date); // Ordenar por data
    });

    // Itera sobre cada tarefa na lista recebida
// Itera sobre cada tarefa na lista recebida
tarefas.forEach((tarefa, index) => {
    // Cria um novo elemento <li> para a tarefa
    const itemTarefa = document.createElement('li');
    itemTarefa.className = `list-group-item task-item`;

    // Cria um novo elemento <div> para agrupar os elementos da tarefa
    const tarefaDiv = document.createElement('div');
    tarefaDiv.className = 'task-actions';

    // Cria a data da tarefa formatada no formato dd/mm/yyyy
    const taskDate = document.createElement('span');
    taskDate.className = 'task-date';
    taskDate.textContent = formatarData(tarefa.date);

    // Cria a checkbox para marcar a tarefa como concluída
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'custom-control-input';
    checkbox.name = 'completed';
    checkbox.id = `checkbox_${tarefa._id}`;
    checkbox.checked = tarefa.completed;
    checkbox.setAttribute('data-task-id', tarefa._id);

    // Cria a label para a tarefa
    const label = document.createElement('label');
    label.className = `custom-control-label checkbox-label ${tarefa.completed ? 'completed' : ''}`;
    label.htmlFor = `checkbox_${tarefa._id}`;
    label.textContent = tarefa.task;

    // Adiciona os elementos ao div da tarefa
    tarefaDiv.appendChild(taskDate);

    const containerCheckbox = document.createElement('div');
    containerCheckbox.className = 'custom-control custom-checkbox checkbox-container';
    containerCheckbox.appendChild(checkbox);
    containerCheckbox.appendChild(label);

    tarefaDiv.appendChild(containerCheckbox);

    // Create the remove button element
    const botaoRemover = document.createElement('button');
    botaoRemover.className = 'btn btn-danger btn-remove mr-2'; // Add the button classes and margin class
    botaoRemover.innerHTML = '<i class="fas fa-trash"></i>'; // Set the button content
    botaoRemover.setAttribute('data-task-id', tarefa._id);

    // Adiciona o botão de remoção ao div da tarefa
    tarefaDiv.appendChild(botaoRemover);

    // Adiciona o div da tarefa ao item de tarefa
    itemTarefa.appendChild(tarefaDiv);

    // Adicione o item de tarefa à lista correspondente (trabalho ou pessoal)
    if (tarefa.category == 'trabalho') {
        listaTarefasTrabalho.appendChild(itemTarefa);
    } else {
        listaTarefasPessoal.appendChild(itemTarefa);
    }

    // Adiciona o evento de mudança para a checkbox
    checkbox.addEventListener('change', function() {
        const taskId = this.getAttribute('data-task-id');
        const tarefaConcluida = this.checked;
        marcarTarefaComoConcluida(taskId, tarefaConcluida);
    });

    // Adiciona o evento de clique para o botão de remover
    botaoRemover.addEventListener('click', function(event) {
        console.log('xd')
        const taskId = this.getAttribute('data-task-id');
        removerTarefa(taskId);
    });
    });
}
