#!/bin/bash

# Verificar e desativar o ambiente virtual atual, se estiver ativado
if [[ "$VIRTUAL_ENV" != "" ]]; then
    echo "Desativando o ambiente virtual existente..."
    deactivate
    echo "Ambiente virtual desativado."
fi

# Remover o ambiente virtual antigo
if [[ -d "venv" ]]; then
    echo "Removendo o ambiente virtual antigo..."
    rm -rf venv
    echo "Ambiente virtual antigo removido."
fi

# Verificar se o Python 3.10 e venv estão instalados
if ! command -v python3.10 &> /dev/null; then
    echo "Python 3.10 não encontrado, instalando..."
    sudo apt-get update
    sudo apt-get install -y python3.10 python3.10-venv
else
    echo "Python 3.10 já está instalado."
fi

# Criar um novo ambiente virtual com Python 3.10
python3.10 -m venv venv

# Verificar se o Composer está instalado, senão, instalar
if ! command -v composer &> /dev/null; then
    echo "Composer não encontrado, instalando..."
    php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
    php composer-setup.php
    php -r "unlink('composer-setup.php');"
    sudo mv composer.phar /usr/local/bin/composer
else
    echo "Composer já está instalado."
fi

# Atualizar dependências usando o Composer
composer update

# Instalar pacotes Python a partir do arquivo requirements.txt
source venv/bin/activate
deactivate || { echo "Falha ao desativar o ambiente virtual."; exit 1; }

echo "Processo concluído!"
echo "Agora, por favor, ative o ambiente virtual manualmente usando: source venv/bin/activate e pip install -r requirements.txt"
