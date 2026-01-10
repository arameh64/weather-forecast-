const args = process.argv.slice(2)

let citiesInput = []

let flags = {
  today: false,
  tomorrow: false,
  week: false,
  brief: false,
  compare: false
}
const weatherMap = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Dense freezing drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Heavy freezing rain",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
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

async function main()
{
  if (flags.compare)
    return runCompare()

  if (flags.week)
    return runWeek()

  if (flags.tomorrow)
    return runTomorrow()

  if (flags.brief)
    return runBrief()

  return runToday()
}

async function getTodayData(city)
{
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

    return {
      city,
      maxTemp,
      minTemp,
      avgTemp,
      maxHumidity: maxH,
      humidTime: times[maxHI]
    }
  }
  catch (err)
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

    console.log(`\n${info.city.toUpperCase()} – Next 24h:`)
    console.log(`  Max temp: ${info.maxTemp}°C`)
    console.log(`  Min temp: ${info.minTemp}°C`)
    console.log(`  Avg temp: ${info.avgTemp}°C`)
    console.log(`  Most humid: ${info.maxHumidity}% at ${info.humidTime}`)
  }
}

async function runTomorrow()
{
  console.log("TOMORROW MODE")
  for (let city of citiesInput)
    console.log("  ->", city)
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

      console.log(`\n${city.toUpperCase()} – 7 Day Forecast:`)

      for (let i = 0; i < days.length; i++)
      {
        console.log(`${days[i]}  |  ${minTemps[i]}°C → ${maxTemps[i]}°C`)
      }
    }
    catch (err)
    {
      console.log("Failed to fetch weekly weather for:", city)
      console.log(err.message)
    }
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
      const times = data.hourly.time

      console.log(`\n${city.toUpperCase()} BRIEF:`)
      console.log(`Temp now:", ${temps[0]}, °C Humidity: ${humidity[0]} %`)
    
    }
    catch (error)
    {
      console.log("Failed to fetch weather for:", city)
      console.log(error.message)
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

  console.log(`\nCOMPARE – Next 24h`)
  console.log(`${data1.city.toUpperCase()} vs ${data2.city.toUpperCase()}`)
  console.log("----------------------------------")

  console.log(`Max temp: ${data1.maxTemp}°C  |  ${data2.maxTemp}°C`)
  console.log(`Min temp: ${data1.minTemp}°C  |  ${data2.minTemp}°C`)
  console.log(`Avg temp: ${data1.avgTemp}°C  |  ${data2.avgTemp}°C`)
  console.log(`Max humidity: ${data1.maxHumidity}%  |  ${data2.maxHumidity}%`)

  const warmer =
    data1.avgTemp > data2.avgTemp ? data1.city :
    data1.avgTemp < data2.avgTemp ? data2.city :
    "Neither, same temp"

  console.log("----------------------------------")
  console.log("Warmer on average:", warmer)
}

//
//
//
//
//
// where shit starts happening
//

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
  {
    citiesInput.push(arg.toLowerCase())
  }
}
main()

