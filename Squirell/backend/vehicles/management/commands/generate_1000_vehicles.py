import random
from django.core.management.base import BaseCommand
from vehicles.models import Vehicle, VehicleImage


class Command(BaseCommand):
    help = 'Generate 1,000+ realistic Indian vehicles with verified Cloudinary photos in Bhopal'

    def add_arguments(self, parser):
        parser.add_argument(
            '--keep-existing',
            action='store_true',
            help='Keep existing seeded vehicles instead of wiping the database'
        )

    def handle(self, *args, **options):
        if not options['keep_existing']:
            self.stdout.write(self.style.WARNING('Clearing old vehicles to prevent duplicates...'))
            VehicleImage.objects.all().delete()
            Vehicle.objects.all().delete()

        self.stdout.write('Generating 1,000+ realistic vehicles...')

        # Model catalog mapped directly with your uploaded Cloudinary photos
        cars_catalog = [
            {
                'brand': 'Mahindra',
                'title': 'Scorpio-N',
                'body_type': 'SUV',
                'fuel_type': 'DIESEL',
                'p_min': 1385000,
                'p_max': 2454000,
                'engine': '2.2L mHawk Diesel',
                'mileage': '15.5 kmpl',
                'power': '172 bhp',
                'torque': '400 Nm',
                'transmission': '6-Speed Manual / AT',
                'seats': '7 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796360241/scorpio-n-exterior-right-front-three-quarter-138'
            },
            {
                'brand': 'Mahindra',
                'title': 'Thar Roxx',
                'body_type': 'SUV',
                'fuel_type': 'DIESEL',
                'p_min': 1299000,
                'p_max': 2249000,
                'engine': '2.2L mHawk 4x4',
                'mileage': '14.0 kmpl',
                'power': '175 bhp',
                'torque': '370 Nm',
                'transmission': '6-Speed AT 4WD',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796360983/thar-roxx-exterior-right-front-three-quarter-2'
            },
            {
                'brand': 'Maruti Suzuki',
                'title': 'Wagon R',
                'body_type': 'Hatchback',
                'fuel_type': 'PETROL',
                'p_min': 499000,
                'p_max': 724000,
                'engine': '1.2L K-Series DualJet',
                'mileage': '24.3 kmpl',
                'power': '89 bhp',
                'torque': '113 Nm',
                'transmission': '5-Speed AMT',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796151596/wagon-r-exterior-right-front-three-quarter-6.webp'
            },
            {
                'brand': 'Maruti Suzuki',
                'title': 'Swift',
                'body_type': 'Hatchback',
                'fuel_type': 'PETROL',
                'p_min': 584000,
                'p_max': 896000,
                'engine': '1.2L Z-Series',
                'mileage': '25.7 kmpl',
                'power': '80 bhp',
                'torque': '112 Nm',
                'transmission': '5-Speed Manual',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796361717/swift-exterior-right-front-three-quarter-31'
            },
            {
                'brand': 'Maruti Suzuki',
                'title': 'Fronx',
                'body_type': 'SUV',
                'fuel_type': 'PETROL',
                'p_min': 695000,
                'p_max': 1208000,
                'engine': '1.0L Boosterjet Turbo',
                'mileage': '21.5 kmpl',
                'power': '99 bhp',
                'torque': '148 Nm',
                'transmission': '6-Speed Automatic',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796361808/fronx-exterior-right-front-three-quarter-109'
            },
            {
                'brand': 'Maruti Suzuki',
                'title': 'Baleno',
                'body_type': 'Hatchback',
                'fuel_type': 'PETROL',
                'p_min': 599000,
                'p_max': 999000,
                'engine': '1.2L DualJet',
                'mileage': '22.3 kmpl',
                'power': '89 bhp',
                'torque': '113 Nm',
                'transmission': '5-Speed Manual',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796361648/baleno-2026-exterior-right-front-three-quarter-5'
            },
            {
                'brand': 'Maruti Suzuki',
                'title': 'Brezza',
                'body_type': 'SUV',
                'fuel_type': 'PETROL',
                'p_min': 834000,
                'p_max': 1414000,
                'engine': '1.5L K15C Smart Hybrid',
                'mileage': '19.8 kmpl',
                'power': '102 bhp',
                'torque': '137 Nm',
                'transmission': '6-Speed AT',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796361571/brezza-exterior-right-front-three-quarter-33'
            },
            {
                'brand': 'Maruti Suzuki',
                'title': 'Ertiga',
                'body_type': 'MUV',
                'fuel_type': 'PETROL',
                'p_min': 869000,
                'p_max': 1303000,
                'engine': '1.5L K15C',
                'mileage': '20.5 kmpl',
                'power': '102 bhp',
                'torque': '137 Nm',
                'transmission': '5-Speed Manual',
                'seats': '7 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796361493/ertiga-exterior-right-front-three-quarter-10'
            },
            {
                'brand': 'Tata',
                'title': 'Nexon',
                'body_type': 'SUV',
                'fuel_type': 'PETROL',
                'p_min': 799000,
                'p_max': 1549000,
                'engine': '1.2L Turbocharged Revotron',
                'mileage': '17.4 kmpl',
                'power': '118 bhp',
                'torque': '170 Nm',
                'transmission': '7-Speed DCA',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796361405/nexon-exterior-right-front-three-quarter-79'
            },
            {
                'brand': 'Mahindra',
                'title': 'XUV 3XO EV',
                'body_type': 'Compact SUV',
                'fuel_type': 'ELECTRIC',
                'p_min': 1389000,
                'p_max': 1546000,
                'engine': '39 kWh High-Density Battery',
                'mileage': '400 km (Claimed Range)',
                'power': '140 bhp e-Motor',
                'torque': '310 Nm Instant',
                'transmission': 'Single-Speed Automatic',
                'seats': '5 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796403195/xuv-3xo-ev-exterior-right-front-three-quarter-3'
            },
            {
                'brand': 'Rolls-Royce',
                'title': 'Spectre',
                'body_type': 'Coupe',
                'fuel_type': 'ELECTRIC',
                'p_min': 75000000,
                'p_max': 95000000,
                'engine': '102 kWh Dual-Motor AWD',
                'mileage': '530 km (Claimed Range)',
                'power': '577 bhp',
                'torque': '900 Nm Instant',
                'transmission': 'Single-Speed Luxury Drive',
                'seats': '4 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796399176/spectre-exterior-right-front-three-quarter-4'
            },
        ]

        bikes_catalog = [
            {
                'brand': 'Hero',
                'title': 'Splendor Plus',
                'body_type': 'Commuter',
                'fuel_type': 'PETROL',
                'p_min': 78000,
                'p_max': 85000,
                'engine': '97.2 cc Air-cooled i3S',
                'mileage': '68 kmpl',
                'power': '7.91 bhp',
                'torque': '8.05 Nm',
                'transmission': '4-Speed Manual',
                'seats': '2 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796362775/hero-splendor-plus-drum-brake-obd-2b1781853833152'
            },
            {
                'brand': 'Honda',
                'title': 'Shine 125',
                'body_type': 'Commuter',
                'fuel_type': 'PETROL',
                'p_min': 80000,
                'p_max': 90000,
                'engine': '123.94 cc eSP Engine',
                'mileage': '60 kmpl',
                'power': '10.59 bhp',
                'torque': '11 Nm',
                'transmission': '5-Speed Manual',
                'seats': '2 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796362736/honda-shine-drum1751549564957'
            },
            {
                'brand': 'Hero',
                'title': 'HF Deluxe',
                'body_type': 'Commuter',
                'fuel_type': 'PETROL',
                'p_min': 60000,
                'p_max': 75000,
                'engine': '97.2 cc Fuel Injected',
                'mileage': '70 kmpl',
                'power': '7.91 bhp',
                'torque': '8.05 Nm',
                'transmission': '4-Speed Manual',
                'seats': '2 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796362675/--hf-100-obd-2b1744803664892'
            },
            {
                'brand': 'Bajaj',
                'title': 'Platina 110',
                'body_type': 'Commuter',
                'fuel_type': 'PETROL',
                'p_min': 68000,
                'p_max': 80000,
                'engine': '115.45 cc DTS-i with ABS',
                'mileage': '72 kmpl',
                'power': '8.48 bhp',
                'torque': '9.81 Nm',
                'transmission': '5-Speed Manual',
                'seats': '2 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796362631/bajaj-select-model-black--blue-1671529556548'
            },
            {
                'brand': 'Hero',
                'title': 'Glamour X',
                'body_type': 'Commuter',
                'fuel_type': 'PETROL',
                'p_min': 86570,
                'p_max': 95790,
                'engine': '124.7 cc Digital Console',
                'mileage': '55 kmpl',
                'power': '10.7 bhp',
                'torque': '10.6 Nm',
                'transmission': '5-Speed Manual',
                'seats': '2 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796362538/--standard1755667400340'
            },
            {
                'brand': 'TVS',
                'title': 'Raider 125',
                'body_type': 'Commuter',
                'fuel_type': 'PETROL',
                'p_min': 82000,
                'p_max': 110000,
                'engine': '124.8 cc 3-Valve Engine',
                'mileage': '60 kmpl',
                'power': '11.2 bhp',
                'torque': '11.2 Nm',
                'transmission': '5-Speed Manual',
                'seats': '2 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796362481/tvs-raider-125-drum1782714870875'
            },
            {
                'brand': 'Bajaj',
                'title': 'Pulsar N125',
                'body_type': 'Commuter',
                'fuel_type': 'PETROL',
                'p_min': 91690,
                'p_max': 93160,
                'engine': '124.58 cc Streetfighter',
                'mileage': '56 kmpl',
                'power': '11.8 bhp',
                'torque': '11.0 Nm',
                'transmission': '5-Speed Manual',
                'seats': '2 Seater',
                'image': 'https://res.cloudinary.com/rtgqlxoa/image/upload/v1796362433/bajaj-pulsar-n125-disc-bluetooth1729599431255'
            },
        ]

        bhopal_localities = [
            'MP Nagar Zone 1', 'MP Nagar Zone 2', 'Arera Colony (E-3)', 'Arera Colony (E-7)',
            'Kolar Road, Chuna Bhatti', 'Hoshangabad Road', 'Govindpura Industrial Area',
            'Hamidia Road', 'Berasia Road', 'Indrapuri Sector C', 'Shahpura Lake View',
            'Ayodhya Bypass Road', 'Bairagarh Main Road', 'Bittan Market Area', 'Misrod Main Road'
        ]

        variants_suffixes = [
            'VXi', 'ZXi', 'ZXi Plus', 'LXi', 'AX7', 'Z8L', 'MX3', 'Pure', 'Adventure',
            'Fearless Plus', 'Creative', 'Dark Edition', 'Top Model Disc', 'XTEC Bluetooth',
            'Special Edition'
        ]

        vehicles_batch = []
        target_count = 1020

        for i in range(target_count):
            # 65% Cars, 35% Bikes
            is_car = random.random() < 0.65
            item = random.choice(cars_catalog) if is_car else random.choice(bikes_catalog)
            v_type = '4W' if is_car else '2W'

            # 60% Brand New, 40% Pre-Owned
            is_preowned = random.random() < 0.40
            condition = 'USED' if is_preowned else 'NEW'

            suffix = random.choice(variants_suffixes)
            display_title = f"{item['title']} {suffix} #{i + 1}"

            # Pricing calculation
            if is_preowned:
                discount_factor = random.uniform(0.48, 0.78)
                price = int(item['p_min'] * discount_factor)
                max_price = price
                desc = (
                    f"Well-maintained pre-owned {item['brand']} {item['title']} with full service records. "
                    f"Multi-point inspected by certified engineers in Bhopal. Non-accidental guarantee."
                )
            else:
                price = item['p_min']
                max_price = item['p_max']
                desc = (
                    f"Brand new showroom unit of {item['brand']} {item['title']} available with full factory warranty, "
                    f"zero-depreciation insurance tie-ups, and special dealership delivery in Bhopal."
                )

            address = random.choice(bhopal_localities)
            pincode = random.choice(['462011', '462016', '462023', '462026', '462042', '462001'])

            v = Vehicle(
                brand=item['brand'],
                title=display_title,
                condition=condition,
                vehicle_type=v_type,
                body_type=item['body_type'],
                sub_category=f"{item['body_type']} Segment",
                fuel_type=item['fuel_type'],
                price=price,
                max_price=max_price,
                is_popular=random.random() < 0.30,
                is_approved=True,
                engine=item['engine'],
                power=item['power'],
                torque=item['torque'],
                mileage=item['mileage'],
                transmission=item['transmission'],
                fuel_tank='45 L' if is_car else '10 L',
                seating_capacity=item['seats'],
                boot_space='380 L' if is_car else 'N/A',
                ground_clearance='185 mm' if is_car else '165 mm',
                safety_rating='ABS, Dual/6 Airbags, ISOFIX' if is_car else 'CBS / IBS Integrated Braking',
                top_speed=f"{random.randint(140, 190)} km/h" if is_car else f"{random.randint(85, 115)} km/h",
                address=address,
                city='Bhopal',
                state='Madhya Pradesh',
                pincode=pincode,
                description=desc,
                image_url=item['image'],
            )
            vehicles_batch.append(v)

        # High performance bulk database insert
        Vehicle.objects.bulk_create(vehicles_batch, batch_size=250)
        self.stdout.write(self.style.SUCCESS(
            f'Generated & inserted {len(vehicles_batch)} vehicles into the database successfully!'
        ))