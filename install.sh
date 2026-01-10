#!/usr/bin/env bash

set -e

echo "=== CLI Weather Tool Setup ==="

# check node
if ! command -v node >/dev/null 2>&1; then
    echo "Node.js not found. Installing..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
else
    echo "Node.js found: $(node -v)"
fi

# check npm
if ! command -v npm >/dev/null 2>&1; then
    echo "npm not found. Something is wrong with Node install."
    exit 1
fi

# install sqlite3 system lib
echo "Installing sqlite3..."
sudo apt-get install -y sqlite3 libsqlite3-dev

# install node deps
echo "Installing node dependencies..."
npm install sqlite3

echo "=== Setup complete. You can now run: node app.js yerevan ==="