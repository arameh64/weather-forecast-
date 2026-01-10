const sqlite3 = require("sqlite3").verbose()

const db = new sqlite3.Database("weather.db")

db.run(`
    CREATE TABLE IF NOT EXISTS weather_cache (
        city TEXT PRIMARY KEY,
        timestamp INTEGER,
        maxTemp REAL,
        minTemp REAL,
        avgTemp REAL,
        maxHumidity INTEGER,
        humidTime TEXT
    )
`)

const args = process.argv.slice(2)
const CACHE_TTL = 10 * 60 * 1000

let citiesInput = []

let flags = {
    today: false,
    tomorrow: false,
    week: false,
    brief: false,
    compare: false
}

const cities = {
    yerevan: [40.1872, 44.5152],
    tbilisi: [41.7151, 44.8271],
    batumi: [41.6168, 41.6367],
    tehran: [35.6892, 51.3890],
    moscow: [55.7558, 37.6173],
    sochi: [43.6028, 39.7342],
    krasnodar: [45.0355, 38.9753],
    istanbul: [41.0082, 28.9784],
    ankara: [39.9334, 32.8597],
    dubai: [25.2048, 55.2708],
    doha: [25.2854, 51.5310],
    athens: [37.9838, 23.7275],
    rome: [41.9028, 12.4964],
    milan: [45.4642, 9.1900],
    paris: [48.8566, 2.3522],
    berlin: [52.5200, 13.4050],
    vienna: [48.2082, 16.3738],
    prague: [50.0755, 14.4378],
    madrid: [40.4168, -3.7038],
    london: [51.5074, -0.1278]
}

function getFromDb(city)
{
    return new Promise((resolve) =>
    {
        db.get(
            "SELECT * FROM weather_cache WHERE city = ?",
            [city],
            (err, row) =>
            {
                if (err || !row)
                    return resolve(null)

                const age = Date.now() - row.timestamp
                if (age > CACHE_TTL)
                    return resolve(null)

                resolve({
                    city: row.city,
                    maxTemp: row.maxTemp,
                    minTemp: row.minTemp,
                    avgTemp: row.avgTemp,
                    maxHumidity: row.maxHumidity,
                    humidTime: row.humidTime
                })
            }
        )
    })
}

function saveToDb(data)
{
    db.run(
        `
        INSERT OR REPLACE INTO weather_cache
        (city, timestamp, maxTemp, minTemp, avgTemp, maxHumidity, humidTime)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
            data.city,
            Date.now(),
            data.maxTemp,
            data.minTemp,
            data.avgTemp,
            data.maxHumidity,
            data.humidTime
        ]
    )
}

async function getTodayData(city)
{
    const cached = await getFromDb(city)
    if (cached)
        return cached

    if (!cities[city])
        return null

    const [lat, lon] = cities[city]
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m`

    try
    {
        const res = await fetch(url)
        const data = await res.json()

        if (!data.current_weather || !data.hourly)
            return null

        const temps = data.hourly.temperature_2m
        const humidity = data.hourly.relative_humidity_2m
        const times = data.hourly.time

        let maxTemp = temps[0]
        let minTemp = temps[0]
        let sumTemp = 0

        let maxH = humidity[0]
        let maxHI = 0

        for (let j = 0; j < 24; j++)
        {
            const t = temps[j]
            const h = humidity[j]

            if (t > maxTemp) maxTemp = t
            if (t < minTemp) minTemp = t

            sumTemp += t

            if (h > maxH)
            {
                maxH = h
                maxHI = j
            }
        }

        const avgTemp = (sumTemp / 24).toFixed(1)

        const result = {
            city,
            maxTemp,
            minTemp,
            avgTemp,
            maxHumidity: maxH,
            humidTime: times[maxHI]
        }

        saveToDb(result)

        return result
    }
    catch
    {
        return null
    }
}

async function runToday()
{
    for (let city of citiesInput)
    {
        const info = await getTodayData(city)

        if (!info)
        {
            console.log("City not found or no data:", city)
            continue
        }

        console.log(`\n${info.city.toUpperCase()} – Next 24h`)
        console.log(`Max: ${info.maxTemp}°C  Min: ${info.minTemp}°C  Avg: ${info.avgTemp}°C`)
        console.log(`Humidity peak: ${info.maxHumidity}% at ${info.humidTime}`)
    }
}

async function runBrief()
{
    for (let city of citiesInput)
    {
        if (!cities[city])
        {
            console.log("City not found:", city)
            continue
        }

        const [lat, lon] = cities[city]
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m`

        try
        {
            const res = await fetch(url)
            const data = await res.json()

            if (!data.current_weather || !data.hourly)
            {
                console.log("No weather data for:", city)
                continue
            }

            const temps = data.hourly.temperature_2m
            const humidity = data.hourly.relative_humidity_2m

            console.log(`${city.toUpperCase()}  |  ${temps[0]}°C  |  ${humidity[0]}%`)
        }
        catch (error)
        {
            console.log("Failed to fetch weather for:", city)
            console.log(error.message)
        }
    }
}

async function runWeek()
{
    for (let city of citiesInput)
    {
        if (!cities[city])
        {
            console.log("City not found:", city)
            continue
        }

        const [lat, lon] = cities[city]
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min&timezone=auto`

        try
        {
            const res = await fetch(url)
            const data = await res.json()

            if (!data.daily)
            {
                console.log("No weekly data for:", city)
                continue
            }

            const days = data.daily.time
            const maxTemps = data.daily.temperature_2m_max
            const minTemps = data.daily.temperature_2m_min

            console.log(`\n${city.toUpperCase()} – 7 Day Forecast`)

            for (let i = 0; i < days.length; i++)
                console.log(`${days[i]}  |  ${minTemps[i]}°C → ${maxTemps[i]}°C`)
        }
        catch (err)
        {
            console.log("Failed to fetch weekly weather for:", city)
            console.log(err.message)
        }
    }
}

async function runCompare()
{
    if (citiesInput.length < 2)
    {
        console.log("Compare mode needs at least 2 cities")
        return
    }

    const city1 = citiesInput[0]
    const city2 = citiesInput[1]

    const data1 = await getTodayData(city1)
    const data2 = await getTodayData(city2)

    if (!data1 || !data2)
    {
        console.log("Failed to get data for one or both cities")
        return
    }

    console.log(`\n${data1.city.toUpperCase()}  VS  ${data2.city.toUpperCase()}`)
    console.log(`Max: ${data1.maxTemp}°C  |  ${data2.maxTemp}°C`)
    console.log(`Min: ${data1.minTemp}°C  |  ${data2.minTemp}°C`)
    console.log(`Avg: ${data1.avgTemp}°C  |  ${data2.avgTemp}°C`)
    console.log(`Humidity: ${data1.maxHumidity}%  |  ${data2.maxHumidity}%`)

    const warmer =
        data1.avgTemp > data2.avgTemp ? data1.city :
        data1.avgTemp < data2.avgTemp ? data2.city :
        "same"

    console.log("Warmer:", warmer)
}

async function main()
{
    if (flags.compare)
        return runCompare()

    if (flags.week)
        return runWeek()

    if (flags.tomorrow)
        return runToday()

    if (flags.brief)
        return runBrief()

    return runToday()
}

for (let arg of args)
{
    if (arg.startsWith("--"))
    {
        if (arg === "--today") flags.today = true
        else if (arg === "--tomorrow") flags.tomorrow = true
        else if (arg === "--week") flags.week = true
        else if (arg === "--brief") flags.brief = true
        else if (arg === "--compare") flags.compare = true
        else
        {
            console.log("Unknown flag:", arg)
            process.exit(1)
        }
    }
    else
        citiesInput.push(arg.toLowerCase())
}

if (citiesInput.length === 0)
{
    console.log("Give at least one city")
    process.exit(1)
}

main()