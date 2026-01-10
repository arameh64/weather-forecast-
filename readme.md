# 🌦️ CLI Weather Forecast Tool (Node.js + SQLite)

A command-line weather application built in **Node.js** that fetches real-time and forecast data from the Open-Meteo API, with **local SQLite caching** for performance and efficiency.

This project focuses on clean logic, data processing, and CLI design rather than UI or frameworks.

---

## Overview

This is a logic-driven CLI tool built to work with real weather data and present it in a clear, usable way directly in the terminal.

It demonstrates:

- API integration  
- Asynchronous data handling  
- Data processing and aggregation  
- Local persistence with SQLite  
- Cache invalidation using TTL  
- Structured program design  

All functionality is implemented in pure Node.js.

---

## What It Does

The tool allows querying weather data for multiple cities from the terminal, with support for:

- **Next 24h summary** (max / min / average temperature + humidity peak)
- **7-day forecast mode**
- **Quick brief snapshot mode**
- **City vs City comparison mode**
- **Automatic caching with expiration**

Output is formatted for readability and quick inspection.

---

## Project Structure

- `logic.js` – main application file  
- `weather.db` – SQLite database (created automatically)  
- `download.sh` – setup script to install required dependencies  

---

## Linux/mac setup


The project includes a setup script to install all required dependencies.

From the project root:

```bash
./download.sh


chmod +x download.sh
./download.sh

```

## Windows setup

For Windows users, a PowerShell setup script is included.

From the project root, open PowerShell and run:

``` powershell

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass

.\setup.ps1

```
