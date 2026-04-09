import { NextResponse } from 'next/server'
import { getVehicleSpecs, getMarketValue } from '@/lib/carsxe'

export async function POST(req: Request) {
    try {
        const { vin, mileage } = await req.json()
        if (!vin) return NextResponse.json({ error: 'VIN is required' }, { status: 400 })

        const [specs, marketValue] = await Promise.all([
            getVehicleSpecs(vin),
            mileage ? getMarketValue(vin, mileage) : Promise.resolve(null)
        ])

        if (!specs) return NextResponse.json({ error: 'Failed to fetch specs' }, { status: 500 })

        return NextResponse.json({ specs, marketValue })
    } catch (error) {
        console.error('CarsXE API Route Error:', error)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
