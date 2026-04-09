export async function getVehicleSpecs(vin: string) {
    const apiKey = process.env.CARSXE_API_KEY
    if (!apiKey) return null

    try {
        const response = await fetch(`https://api.carsxe.com/specs?key=${apiKey}&vin=${vin}`)
        if (!response.ok) throw new Error('CarsXE API error')
        return await response.json()
    } catch (error) {
        console.error('CarsXE Specs Error:', error)
        return null
    }
}

export async function getMarketValue(vin: string, mileage: number) {
    const apiKey = process.env.CARSXE_API_KEY
    if (!apiKey) return null

    try {
        const response = await fetch(`https://api.carsxe.com/market-value?key=${apiKey}&vin=${vin}&mileage=${mileage}`)
        if (!response.ok) throw new Error('CarsXE API error')
        return await response.json()
    } catch (error) {
        console.error('CarsXE Market Value Error:', error)
        return null
    }
}
