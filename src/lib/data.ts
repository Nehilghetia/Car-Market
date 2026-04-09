export const MOCK_CARS = [
    // PAGE 1
    {
        id: "1",
        make: "Tesla",
        model: "Model S Plaid",
        year: 2023,
        price: 15500000,
        fuelType: "Electric",
        transmission: "Automatic",
        mileage: 1200,
        image: "/cars/tesla-s.png",
        isFeatured: true,
        location: "Mumbai",
        gallery: [
            "/cars/tesla-s.png",
            "/cars/tesla-s-2.png",
            "/cars/tesla-s-3.png",
            "/cars/tesla-s-4.png"
        ]
    },
    {
        id: "2",
        make: "BMW",
        model: "M4 Competition",
        year: 2022,
        price: 9800000,
        fuelType: "Petrol",
        transmission: "Automatic",
        mileage: 5600,
        image: "/cars/bmw-m4.png",
        location: "Delhi",
        gallery: [
            "/cars/bmw-m4.png",
            "https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=2070&auto=format&fit=crop", // BMW Front
            "https://images.unsplash.com/photo-1619362280286-f1f8fd5032ed?q=80&w=1974&auto=format&fit=crop", // BMW Int
            "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?q=80&w=2070&auto=format&fit=crop"  // BMW Rear
        ]
    },
    {
        id: "3",
        make: "Audi",
        model: "RS e-tron GT",
        year: 2023,
        price: 17500000,
        fuelType: "Electric",
        transmission: "Automatic",
        mileage: 800,
        image: "/cars/audi-etron.png",
        location: "Bangalore",
        gallery: [
            "/cars/audi-etron.png",
            "https://images.unsplash.com/photo-1614200187524-dc4b84210ee1?q=80&w=2070&auto=format&fit=crop", // Audi Front
            "https://images.unsplash.com/photo-1606148664019-596ac060fd96?q=80&w=1974&auto=format&fit=crop", // Audi Int
            "https://images.unsplash.com/photo-1614200171063-2396e959bb49?q=80&w=2070&auto=format&fit=crop"  // Audi Rear
        ]
    },
    {
        id: "4",
        make: "Porsche",
        model: "911 Carrera S",
        year: 2021,
        price: 18500000,
        fuelType: "Petrol",
        transmission: "Automatic",
        mileage: 12000,
        image: "/cars/porsche-911.png",
        location: "Pune",
        gallery: [
            "/cars/porsche-911.png",
            "https://images.unsplash.com/photo-1611821064430-0d40291d0f0b?q=80&w=1974&auto=format&fit=crop", // Porsche Int
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=2070&auto=format&fit=crop", // Porsche Front
            "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=2070&auto=format&fit=crop"  // Porsche Rear
        ]
    },
    {
        id: "5",
        make: "Mercedes-Benz",
        model: "EQS 580",
        year: 2023,
        price: 16500000,
        fuelType: "Electric",
        transmission: "Automatic",
        mileage: 200,
        image: "/cars/mercedes-eqs.png",
        location: "Hyderabad",
        gallery: [
            "/cars/mercedes-eqs.png",
            "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=2070&auto=format&fit=crop", // Mercedes Hyperscreen
            "https://images.unsplash.com/photo-1617469767053-d3b508a0d182?q=80&w=2070&auto=format&fit=crop", // Mercedes Rear
            "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?q=80&w=2070&auto=format&fit=crop"  // Mercedes Detail
        ]
    },
    {
        id: "6",
        make: "Lexus",
        model: "LC 500 h",
        year: 2022,
        price: 14500000,
        fuelType: "Hybrid",
        transmission: "Automatic",
        mileage: 3400,
        image: "/cars/lexus-lc.png",
        location: "Chennai",
        gallery: [
            "/cars/lexus-lc.png",
            "https://images.unsplash.com/photo-1549416878-b9ca35c2d47a?q=80&w=1974&auto=format&fit=crop", // Lexus Int
            "https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=2069&auto=format&fit=crop", // Lexus Front
            "https://images.unsplash.com/photo-1590362846016-f949673970f7?q=80&w=2070&auto=format&fit=crop"  // Lexus Detail
        ]
    },
    // PAGE 2
    {
        id: "7",
        make: "Lamborghini",
        model: "Revuelto",
        year: 2024,
        price: 89000000,
        fuelType: "Hybrid/Petrol",
        transmission: "Automatic",
        mileage: 150,
        image: "/cars/lambo.png",
        isFeatured: true,
        location: "Mumbai",
        gallery: [
            "/cars/lambo.png",
            "https://images.unsplash.com/photo-1632230113835-ab35f52985f4?q=80&w=1974&auto=format&fit=crop", // Lambo Interior
            "https://images.unsplash.com/photo-1514316454349-750a7fd3da3a?q=80&w=2070&auto=format&fit=crop", // Lambo Angle
            "https://images.unsplash.com/photo-1614200187524-dc4b84210ee1?q=80&w=2070&auto=format&fit=crop"  // Lambo Dynamic
        ]
    },
    {
        id: "8",
        make: "Ferrari",
        model: "SF90 Stradale",
        year: 2023,
        price: 75000000,
        fuelType: "Hybrid/Petrol",
        transmission: "Automatic",
        mileage: 450,
        image: "/cars/ferrari.png",
        location: "Delhi",
        gallery: [
            "/cars/ferrari.png",
            "https://images.unsplash.com/photo-1592198084033-aade902d1aae?q=80&w=1974&auto=format&fit=crop", // Ferrari Interior
            "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=2070&auto=format&fit=crop", // Ferrari Detail
            "https://images.unsplash.com/photo-1502877338535-766e1452684a?q=80&w=2072&auto=format&fit=crop"  // Ferrari Rear
        ]
    },
    {
        id: "9",
        make: "McLaren",
        model: "750S",
        year: 2024,
        price: 48000000,
        fuelType: "Petrol",
        transmission: "Automatic",
        mileage: 120,
        image: "/cars/mclaren.png",
        location: "Bangalore",
        gallery: [
            "/cars/mclaren.png",
            "https://images.unsplash.com/photo-1594731804107-68b201625d2b?q=80&w=2070&auto=format&fit=crop", // McLaren Cockpit
            "https://images.unsplash.com/photo-1621136138666-4c919d77e483?q=80&w=1974&auto=format&fit=crop", // McLaren Detail
            "https://images.unsplash.com/photo-1614200187524-dc4b84210ee1?q=80&w=2070&auto=format&fit=crop"  // McLaren Rear
        ]
    },
    {
        id: "10",
        make: "Land Rover",
        model: "Range Rover SV",
        year: 2024,
        price: 41000000,
        fuelType: "Petrol",
        transmission: "Automatic",
        mileage: 50,
        image: "/cars/rover.png",
        location: "Pune",
        gallery: [
            "/cars/rover.png",
            "https://images.unsplash.com/photo-1632544431056-821f58a74e0d?q=80&w=1974&auto=format&fit=crop", // Rover Interior
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=2070&auto=format&fit=crop", // Offroad
            "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?q=80&w=2064&auto=format&fit=crop"  // SUV Detail
        ]
    }
]
