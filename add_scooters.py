import json
import urllib.request

API_URL = "https://squirell-oucd.onrender.com/api/vehicles/"

two_wheelers = [
    {
        "brand": "Honda",
        "title": "Activa 6G",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "77720.00",
        "max_price": "91900.00",
        "body_type": "Scooter",
        "sub_category": "Family Scooter",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/44686/activa-6g-right-front-three-quarter.jpeg",
        "address": "Rajpal Honda, MP Nagar Zone 2",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462011",
        "description": "India's highest selling 110cc petrol scooter with silent start and telescopic suspension.",
        "engine": "109.51 cc Single Cylinder",
        "power": "7.79 bhp @ 8000 rpm",
        "torque": "8.84 Nm @ 5500 rpm",
        "mileage": "50 kmpl"
    },
    {
        "brand": "TVS",
        "title": "Jupiter 110",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "76700.00",
        "max_price": "89700.00",
        "body_type": "Scooter",
        "sub_category": "Family Scooter",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/184131/jupiter-right-front-three-quarter-3.jpeg",
        "address": "Bhopal TVS, Hoshangabad Road",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462026",
        "description": "Zyada ka fayda - spacious floorboard, external fuel filler and smooth 113cc engine.",
        "engine": "113.3 cc Engine",
        "power": "7.91 bhp @ 6500 rpm",
        "torque": "9.8 Nm @ 5000 rpm",
        "mileage": "53 kmpl"
    },
    {
        "brand": "Suzuki",
        "title": "Access 125",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "84000.00",
        "max_price": "94800.00",
        "body_type": "Scooter",
        "sub_category": "Premium Scooter",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/124013/access-125-right-front-three-quarter-3.jpeg",
        "address": "Star Suzuki, Hamidia Road",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462001",
        "description": "Top-selling 125cc scooter with retro styling, peppy acceleration and Bluetooth console.",
        "engine": "124 cc 4-Stroke Air Cooled",
        "power": "8.7 PS @ 6750 rpm",
        "torque": "10 Nm @ 5500 rpm",
        "mileage": "48 kmpl"
    },
    {
        "brand": "Hero",
        "title": "Destini 125 XTEC",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "82700.00",
        "max_price": "93700.00",
        "body_type": "Scooter",
        "sub_category": "Family Scooter",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/184851/new-destini-125-right-front-three-quarter.jpeg",
        "address": "Varenyam Motors Hero, Govindpura",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462023",
        "description": "Premium metal-bodied family scooter with Hero i3S fuel-saving tech and digital cluster.",
        "engine": "124.6 cc Single Cylinder",
        "power": "9.0 bhp @ 7000 rpm",
        "torque": "10.4 Nm @ 5500 rpm",
        "mileage": "50 kmpl"
    },
    {
        "brand": "Hero",
        "title": "Pleasure Plus",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "71900.00",
        "max_price": "82500.00",
        "body_type": "Scooter",
        "sub_category": "Compact Scooter",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/104107/pleasure-plus-right-front-three-quarter.jpeg",
        "address": "Sai Motors Hero, Hamidia Road",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462001",
        "description": "Lightweight, easy to maneuver commuter scooter tailored for daily city rides.",
        "engine": "110.9 cc Air Cooled",
        "power": "8.0 bhp @ 7000 rpm",
        "torque": "8.7 Nm @ 5500 rpm",
        "mileage": "52 kmpl"
    },
    {
        "brand": "TVS",
        "title": "Ntorq 125",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "89500.00",
        "max_price": "106000.00",
        "body_type": "Scooter",
        "sub_category": "Sporty Scooter",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/49652/ntorq-125-right-front-three-quarter-11.jpeg",
        "address": "Speed TVS, Kolar Road",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462042",
        "description": "Youth-oriented sporty 125cc scooter with stealth-fighter design and race telemetry.",
        "engine": "124.8 cc 3-Valve Engine",
        "power": "9.38 PS @ 7000 rpm",
        "torque": "10.6 Nm @ 5500 rpm",
        "mileage": "45 kmpl"
    },
    {
        "brand": "Hero",
        "title": "Splendor Plus XTEC",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "78500.00",
        "max_price": "82000.00",
        "body_type": "Commuter",
        "sub_category": "Commuter Bike",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/121873/splendor-plus-xtec-right-front-three-quarter.jpeg",
        "address": "Varenyam Motors Hero, Govindpura",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462023",
        "description": "India's highest mileage commuter bike with real-time mileage indicator and USB charger.",
        "engine": "97.2 cc Single Cylinder",
        "power": "8.02 PS @ 8000 rpm",
        "torque": "8.05 Nm @ 6000 rpm",
        "mileage": "68 kmpl"
    },
    {
        "brand": "Honda",
        "title": "Shine 125",
        "condition": "NEW",
        "vehicle_type": "2W",
        "fuel_type": "PETROL",
        "price": "81200.00",
        "max_price": "86500.00",
        "body_type": "Commuter",
        "sub_category": "Commuter Bike",
        "is_popular": True,
        "image_url": "https://imgd.aeplcdn.com/664x374/n/cw/ec/43482/shine-right-front-three-quarter-3.jpeg",
        "address": "Sai Samarth Honda, MP Nagar",
        "city": "Bhopal",
        "state": "Madhya Pradesh",
        "pincode": "462011",
        "description": "Refined 5-speed 125cc commuter motorcycle trusted for bulletproof engine reliability.",
        "engine": "123.94 cc 4-Stroke Engine",
        "power": "10.59 bhp @ 7500 rpm",
        "torque": "11 Nm @ 6000 rpm",
        "mileage": "55 kmpl"
    }
]

def add_all():
    print(f"Connecting to {API_URL} ...")
    success_count = 0
    for bike in two_wheelers:
        data = json.dumps(bike).encode('utf-8')
        req = urllib.request.Request(
            API_URL,
            data=data,
            headers={
                'Content-Type': 'application/json',
                'User-Agent': 'Mozilla/5.0'
            },
            method='POST'
        )
        try:
            with urllib.request.urlopen(req) as response:
                if response.status in (200, 201):
                    print(f"Added: {bike['brand']} {bike['title']} (Petrol)")
                    success_count += 1
                else:
                    print(f"Failed ({response.status}): {bike['title']}")
        except Exception as e:
            print(f"Error adding {bike['title']}: {e}")

    print(f"\nDone! Added {success_count}/{len(two_wheelers)} 2-wheelers successfully.")

if __name__ == '__main__':
    add_all()