import { category } from './dsl'

export default category('life', 'Everyday', '🌍', 'Animals, places, jobs, things, science and sport', (s) => [
  s('animals', 'Animals', '🦁', `
    Lion, Tiger, Leopard, Cheetah, Jaguar, Panther
    Wolf, Fox, Jackal, Hyena, Coyote
    Dog, Cat, Rabbit, Hare, Guinea pig, Hamster
    Rat, Mouse, Squirrel, Chipmunk, Porcupine, Hedgehog
    Elephant, Rhinoceros, Hippopotamus, Giraffe, Zebra
    Horse, Donkey, Mule, Pony
    Cow, Buffalo, Ox, Yak, Bison, Goat, Sheep
    Monkey, Gorilla, Chimpanzee, Orangutan, Baboon, Lemur
    Bear, Panda, Red panda, Polar bear
    Kangaroo, Wallaby, Koala, Wombat, Platypus
    Snake, Python, Cobra, Anaconda
    Crocodile, Alligator, Gharial
    Lizard, Chameleon, Iguana, Gecko, Komodo dragon
    Frog, Toad, Salamander
    Deer, Moose, Reindeer, Antelope, Gazelle
    Camel, Llama, Alpaca
    Bat, Sloth, Armadillo, Anteater, Pangolin
    Bee, Wasp, Hornet; Butterfly, Moth, Dragonfly; Mosquito, Housefly, Cockroach; Spider, Scorpion, Centipede, Ant
  `, `
    Lion = Tiger : c; Crocodile = Alligator : x; Leopard = Cheetah : x; Frog = Toad : x; Donkey = Mule : x
    Llama = Alpaca : x; Bee = Wasp : x; Butterfly = Moth : x; Dog = Cat : c; Rat = Mouse : x; Rabbit = Hare : x
    Panda = Red panda : t; Sloth = Koala : c; Hippopotamus = Rhinoceros : c; Cockroach = Housefly : c; Giraffe = Ostrich : f
    Jaguar = Leopard : x; Panther = Jaguar : c; Wolf = Fox : c; Fox = Jackal : c; Hyena = Jackal : c; Coyote = Wolf : x
    Guinea pig = Hamster : x; Squirrel = Chipmunk : x; Porcupine = Hedgehog : x; Pony = Horse : x; Zebra = Horse : c; Cow = Buffalo : c
    Yak = Bison : c; Goat = Sheep : c; Gorilla = Chimpanzee : c; Monkey = Baboon : c; Orangutan = Gorilla : c; Bear = Polar bear : c
    Kangaroo = Wallaby : x; Wombat = Koala : c; Python = Anaconda : x; Gharial = Crocodile : c; Chameleon = Iguana : c; Gecko = Chameleon : c
    Deer = Antelope : c; Moose = Reindeer : c; Gazelle = Deer : c; Camel = Llama : c; Anteater = Armadillo : c; Pangolin = Armadillo : c
    Hornet = Wasp : x; Mosquito = Housefly : c; Spider = Scorpion : c; Centipede = Millipede : x; Ant = Termite : c
  `, ['kids']),

  s('birds', 'Birds', '🦜', `
    Eagle, Hawk, Falcon, Vulture, Osprey, Owl
    Parrot, Macaw, Cockatoo, Parakeet, Lovebird
    Sparrow, Finch, Robin, Canary, Bulbul, Myna
    Crow, Raven, Magpie, Blackbird
    Pigeon, Dove
    Peacock, Turkey, Pheasant, Junglefowl
    Hen, Rooster, Duck, Goose, Swan
    Penguin, Puffin, Albatross, Seagull, Pelican
    Flamingo, Crane, Stork, Heron, Egret
    Ostrich, Emu, Kiwi, Cassowary
    Hummingbird, Kingfisher, Woodpecker, Hornbill, Toucan
    Cuckoo, Nightingale, Skylark, Koel
  `, `
    Eagle = Hawk : x; Crow = Raven : x; Pigeon = Dove : x; Duck = Goose : c; Ostrich = Emu : x
    Peacock = Turkey : c; Penguin = Puffin : c; Hen = Rooster : x; Toucan = Hornbill : x; Cuckoo = Koel : x
    Owl = Bat : t; Flamingo = Swan : c; Parrot = Myna : c
  `, ['kids']),

  s('marine', 'Sea creatures', '🐬', `
    Shark, Whale, Dolphin, Orca, Porpoise
    Octopus, Squid, Cuttlefish, Nautilus
    Crab, Lobster, Shrimp, Prawn, Crayfish
    Jellyfish, Sea anemone, Coral, Sea sponge
    Starfish, Sea urchin, Sea cucumber, Sand dollar
    Seal, Sea lion, Walrus, Otter, Manatee, Dugong
    Sea turtle, Tortoise, Sea snake
    Clownfish, Angelfish, Pufferfish, Seahorse
    Tuna, Salmon, Mackerel, Sardine, Hilsa
    Stingray, Manta ray, Eel, Electric eel
    Swordfish, Marlin, Barracuda
  `, `
    Dolphin = Porpoise : x; Seal = Sea lion : x; Octopus = Squid : x; Shrimp = Prawn : x; Sea turtle = Tortoise : t
    Manatee = Dugong : x; Stingray = Manta ray : x; Shark = Whale : c; Starfish = Jellyfish : m; Crab = Lobster : c
    Clownfish = Goldfish : c; Seahorse = Horse : f
  `, ['kids']),

  s('countries', 'Countries', '🌐', `
    India, Nepal, Bangladesh, Pakistan, Sri Lanka, Bhutan, Maldives
    China, Japan, South Korea, North Korea, Mongolia
    Thailand, Vietnam, Indonesia, Malaysia, Singapore, Philippines, Myanmar, Cambodia
    USA, Canada, Mexico
    Brazil, Argentina, Chile, Peru, Colombia
    United Kingdom, Ireland, France, Germany, Netherlands, Belgium
    Italy, Spain, Portugal, Greece
    Sweden, Norway, Denmark, Finland, Iceland
    Poland, Ukraine, Romania, Hungary, Czech Republic
    Russia, Kazakhstan, Uzbekistan
    Australia, New Zealand, Fiji, Papua New Guinea
    Egypt, Morocco, Nigeria, Kenya, South Africa, Ethiopia
    Saudi Arabia, United Arab Emirates, Qatar, Oman, Kuwait, Iran, Iraq, Turkey
    Switzerland, Austria, Slovakia, Slovenia
    Jamaica, Cuba, Bahamas
  `, `
    India = Nepal : c; Australia = Austria : t; Sweden = Switzerland : t; Slovakia = Slovenia : t; Iceland = Ireland : t
    Niger = Nigeria : t; Canada = USA : c; Spain = Portugal : c; New Zealand = Australia : c; North Korea = South Korea : x
    Guinea = Guinea-Bissau : t; Bhutan = Nepal : c; Dominica = Dominican Republic : t
    Sri Lanka = Maldives : c; China = Japan : c; Japan = South Korea : c; Mongolia = Kazakhstan : c; Thailand = Vietnam : c
    Malaysia = Indonesia : c; Singapore = Malaysia : c; Philippines = Indonesia : c; Argentina = Chile : c; Peru = Colombia : c; Brazil = Argentina : c
    United Kingdom = Ireland : c; France = Belgium : c; Germany = Austria : c; Netherlands = Belgium : c; Italy = Greece : c; Spain = Italy : c
    Norway = Sweden : c; Denmark = Norway : c; Finland = Sweden : c; Poland = Czech Republic : c; Romania = Hungary : c
    Egypt = Morocco : c; Kenya = Ethiopia : c; Saudi Arabia = United Arab Emirates : c; Qatar = Kuwait : c; Oman = Qatar : c; Iran = Iraq : t
    Jamaica = Bahamas : c; Cuba = Jamaica : c; Fiji = Papua New Guinea : c
  `),

  s('cities', 'World cities', '🌆', `
    New York, Los Angeles, Chicago, San Francisco, Las Vegas, Miami
    London, Paris, Rome, Athens, Berlin, Amsterdam, Barcelona, Madrid
    Tokyo, Osaka, Seoul, Beijing, Shanghai, Hong Kong, Macau
    Dubai, Abu Dhabi, Doha, Riyadh, Istanbul
    Singapore, Bangkok, Kuala Lumpur, Jakarta, Manila, Hanoi
    Sydney, Melbourne, Auckland, Perth
    Toronto, Vancouver, Montreal
    Mumbai, Delhi, Kolkata, Dhaka, Karachi, Lahore, Kathmandu, Colombo
    Moscow, Saint Petersburg, Prague, Vienna, Budapest, Warsaw
    Cairo, Cape Town, Nairobi, Lagos, Marrakesh
    Rio de Janeiro, São Paulo, Buenos Aires, Mexico City, Lima
    Zurich, Geneva, Venice, Florence, Milan
  `, `
    Kolkata = Dhaka : c; Sydney = Melbourne : x; Zurich = Geneva : x; Venice = Florence : c; Abu Dhabi = Dubai : x
    Paris = London : c; Las Vegas = Macau : c; Tokyo = Osaka : x; Rome = Athens : c; Kathmandu = Thimphu : c
    Budapest = Bucharest : t; Vienna = Venice : t
  `),

  s('places', 'Famous places', '🗼', `
    Taj Mahal, Red Fort, Qutub Minar, India Gate, Gateway of India, Charminar, Hawa Mahal
    Eiffel Tower, Statue of Liberty, Big Ben, Colosseum, Leaning Tower of Pisa, Burj Khalifa
    Great Wall of China, Machu Picchu, Petra, Chichen Itza, Christ the Redeemer, Pyramids of Giza
    Mount Everest, Annapurna, K2, Kangchenjunga, Mount Kilimanjaro, Mount Fuji
    Pashupatinath, Boudhanath, Swayambhunath, Kathmandu Durbar Square, Lumbini
    Golden Temple, Kashi Vishwanath, Vaishno Devi, Kedarnath, Tirupati, Meenakshi Temple
    Grand Canyon, Niagara Falls, Victoria Falls, Sahara Desert, Amazon rainforest, Great Barrier Reef
    Times Square, Hollywood sign, Golden Gate Bridge, Disneyland, Universal Studios, Central Park
    Louvre, British Museum, Vatican, Sistine Chapel
    Stonehenge, Angkor Wat, Borobudur, Easter Island
    Victoria Memorial, Howrah Bridge, Dakshineswar Temple, Marine Drive
    Goa beaches, Kerala backwaters, Ladakh, Rann of Kutch, Andaman Islands
    Phewa Lake, Chitwan National Park, Rara Lake, Sarangkot
  `, `
    Eiffel Tower = Burj Khalifa : c; Taj Mahal = Red Fort : c; India Gate = Gateway of India : x
    Statue of Liberty = Christ the Redeemer : c; Pashupatinath = Kashi Vishwanath : c; Boudhanath = Swayambhunath : x
    Mount Everest = K2 : c; Niagara Falls = Victoria Falls : x; Disneyland = Universal Studios : x
    Golden Gate Bridge = Howrah Bridge : c; Louvre = British Museum : x; Angkor Wat = Borobudur : x; Phewa Lake = Rara Lake : c
    Leaning Tower of Pisa = Qutub Minar : c; Victoria Memorial = Taj Mahal : t
  `),

  s('professions', 'Professions', '👩‍⚕️', `
    Doctor, Surgeon, Nurse, Dentist, Physiotherapist, Pharmacist
    Teacher, Professor, Tutor, Principal, Lecturer
    Engineer, Software developer, Architect, Data scientist, Civil engineer
    Lawyer, Judge, Notary
    Police officer, Detective, Security guard, Soldier, Firefighter
    Chef, Waiter, Baker, Bartender, Barista, Halwai
    Pilot, Air hostess, Astronaut, Ship captain, Train driver
    Actor, Singer, Dancer, Comedian, Magician, Influencer
    Journalist, News anchor, Writer, Photographer, YouTuber
    Farmer, Gardener, Fisherman, Shepherd, Milkman
    Barber, Tailor, Plumber, Electrician, Carpenter, Mechanic
    Accountant, Banker, Chartered accountant, Cashier, Stockbroker
    Shopkeeper, Salesman, Delivery partner, Auto driver, Taxi driver, Postman
    Scientist, Researcher, Chemist, Biologist, Psychologist
    Priest, Pandit, Monk, Astrologer
  `, `
    Doctor = Surgeon : c; Doctor = Nurse : c; Teacher = Professor : c; Lawyer = Judge : c; Pilot = Air hostess : c
    Plumber = Electrician : c; Accountant = Chartered accountant : x; Dentist = Barber : f; Magician = Astrologer : f
    Postman = Delivery partner : c; Chef = Halwai : c; Astronaut = Pilot : c; Detective = Journalist : m; Chemist = Pharmacist : t
    Lecturer = Professor : x; Tutor = Teacher : c; Principal = Teacher : c; Physiotherapist = Doctor : c; Dentist = Doctor : c
    Engineer = Architect : c; Software developer = Data scientist : c; Civil engineer = Architect : c; Police officer = Detective : c
    Security guard = Police officer : c; Soldier = Police officer : c; Firefighter = Police officer : c; Waiter = Bartender : c; Baker = Chef : c
    Barista = Bartender : c; Halwai = Baker : c; Train driver = Pilot : c; Ship captain = Pilot : c; Actor = Comedian : c; Singer = Dancer : c
    Influencer = YouTuber : x; Journalist = News anchor : c; Writer = Journalist : c; Farmer = Gardener : c; Shepherd = Milkman : c
    Barber = Tailor : c; Banker = Accountant : c; Cashier = Banker : c; Stockbroker = Banker : c; Shopkeeper = Salesman : c
    Auto driver = Taxi driver : x; Scientist = Researcher : x; Biologist = Chemist : c; Psychologist = Psychiatrist : x; Priest = Pandit : x
    Monk = Priest : c; Astrologer = Pandit : c
  `, ['kids']),

  s('vehicles', 'Vehicles', '🚗', `
    Car, SUV, Sedan, Hatchback, Jeep
    Bus, Truck, Tempo, Van, Lorry
    Motorbike, Scooter, Scooty, Moped, Bicycle, Electric scooter
    Auto rickshaw, E-rickshaw, Cycle rickshaw, Tuk-tuk, Tonga
    Train, Metro, Tram, Monorail, Bullet train, Local train
    Aeroplane, Helicopter, Jet, Glider, Hot air balloon, Drone
    Ship, Boat, Yacht, Ferry, Submarine, Canoe, Kayak, Shikara, Cruise ship
    Ambulance, Fire truck, Police car, Garbage truck
    Tractor, Bulldozer, Crane, Forklift, JCB
    Rocket, Spaceship, Space shuttle
    Skateboard, Roller skates, Segway, Hoverboard
    Limousine, Sports car, Formula 1 car, Go-kart
    Bullock cart, Camel cart, Sledge
  `, `
    Scooter = Scooty : x; Auto rickshaw = Tuk-tuk : x; Metro = Local train : c; Ship = Boat : c; Helicopter = Drone : c
    Bicycle = Motorbike : c; Bulldozer = JCB : x; Rocket = Spaceship : c; Yacht = Cruise ship : c; Tractor = Bullock cart : c
    Skateboard = Hoverboard : c; Ambulance = Fire truck : c; Truck = Lorry : x; Canoe = Kayak : x; Shikara = Gondola : x
  `, ['kids']),

  s('household', 'Household objects', '🛋️', `
    Sofa, Chair, Stool, Bench, Recliner, Bean bag
    Bed, Mattress, Pillow, Blanket, Bedsheet, Quilt
    Table, Desk, Dining table, Coffee table
    Cupboard, Wardrobe, Shelf, Drawer
    Toothbrush, Toothpaste, Tongue cleaner, Mouthwash
    Soap, Shampoo, Conditioner, Body wash, Face wash
    Mirror, Comb, Hairbrush, Hair dryer
    Bucket, Mug, Tap, Shower, Bathtub
    Broom, Mop, Dustpan, Vacuum cleaner, Duster
    Spoon, Fork, Knife, Ladle, Spatula
    Plate, Bowl, Cup, Glass, Tumbler
    Pan, Pot, Kadhai, Tawa, Pressure cooker
    Curtain, Carpet, Doormat, Cushion
    Clock, Calendar, Photo frame, Painting, Vase
    Lamp, Bulb, Tubelight, Candle, Torch, Lantern
    Lock, Key, Door, Window, Doorbell
    Shoe rack, Hanger, Clothesline, Laundry basket
    Matchbox, Lighter, Gas stove, Chimney
  `, `
    Pillow = Cushion : c; Broom = Mop : c; Spoon = Fork : c; Bucket = Mug : c; Toothbrush = Comb : f; Lock = Key : c
    Clock = Calendar : c; Hanger = Clothesline : c; Cupboard = Wardrobe : x; Bulb = Tubelight : x; Shampoo = Conditioner : x
    Sofa = Bean bag : c; Blanket = Quilt : x; Candle = Torch : c; Pan = Kadhai : c
    Chair = Stool : c; Bench = Stool : c; Recliner = Sofa : c; Mattress = Bed : c; Bedsheet = Blanket : c; Desk = Table : c
    Dining table = Coffee table : c; Shelf = Drawer : c; Toothpaste = Mouthwash : c; Tongue cleaner = Toothbrush : c; Soap = Body wash : c
    Face wash = Soap : c; Comb = Hairbrush : x; Tap = Shower : c; Bathtub = Shower : c; Dustpan = Broom : c; Vacuum cleaner = Mop : c
    Duster = Broom : c; Ladle = Spatula : c; Plate = Bowl : c; Cup = Mug : c; Cup = Glass : c; Glass = Tumbler : x; Pot = Pan : c
    Tawa = Pan : c; Pressure cooker = Kadhai : c; Doormat = Carpet : c; Painting = Photo frame : c; Lamp = Lantern : c; Torch = Lantern : c
    Door = Window : c; Matchbox = Lighter : x; Gas stove = Chimney : c
  `, ['kids']),

  s('electronics', 'Electronic devices', '📱', `
    Smartphone, Feature phone, Tablet, iPad, Kindle
    Laptop, Desktop, Chromebook, MacBook, All-in-one PC
    TV, Smart TV, Projector, Monitor
    Headphones, Earphones, Earbuds, AirPods, Neckband
    Speaker, Bluetooth speaker, Soundbar, Home theatre
    Fridge, Freezer, Washing machine, Microwave, Oven, OTG, Air fryer, Dishwasher
    Ceiling fan, Table fan, Air conditioner, Cooler, Heater, Air purifier
    Camera, DSLR, GoPro, Webcam, CCTV
    Smartwatch, Fitness band, Smart ring
    PlayStation, Xbox, Nintendo Switch, Gaming PC
    Router, Modem, Wi-Fi extender
    Power bank, Charger, Extension board, UPS
    Mixer grinder, Juicer, Blender, Toaster, Electric kettle, Induction cooktop
    Calculator, Printer, Scanner, Photocopier
    Iron, Trimmer, Hair straightener
    Keyboard, Mouse, Pen drive, Hard disk, SD card, Remote control
  `, `
    Laptop = Desktop : c; Smartphone = Tablet : c; PlayStation = Xbox : x; Fridge = Freezer : x; Microwave = Oven : x
    Ceiling fan = Cooler : c; Air conditioner = Cooler : c; Router = Modem : x; Power bank = Charger : c; Printer = Scanner : c
    Mixer grinder = Blender : x; Pen drive = Hard disk : c; Smartwatch = Fitness band : x; AirPods = Earbuds : x
    Remote control = TV : c; Iron = Hair straightener : t
  `),

  s('technology', 'Technology', '💻', `
    Internet, Wi-Fi, Bluetooth, 5G, Hotspot
    Artificial intelligence, Machine learning, Robot, Chatbot, Automation
    Cloud, Server, Database, Data center
    Password, OTP, Fingerprint, Face ID, Captcha, Two-factor authentication
    App, Website, Browser, Search engine, Software, Operating system
    Virus, Malware, Hacker, Firewall, Antivirus, Spam
    Email, Text message, Video call, Notification
    Bitcoin, Ethereum, Blockchain, NFT
    UPI, QR code, Net banking, Credit card, Digital wallet
    Virtual reality, Augmented reality, Metaverse, Hologram
    Coding, Algorithm, Bug, Debugging, Update, Download, Upload
    3D printer, Self-driving car, Electric vehicle, Solar panel
  `, `
    Wi-Fi = Bluetooth : c; Password = OTP : c; Virus = Malware : x; Bitcoin = Ethereum : x; Artificial intelligence = Robot : c
    Cloud = Server : c; Virtual reality = Augmented reality : x; Upload = Download : x; Bug = Virus : t; Fingerprint = Face ID : x
    App = Website : c; UPI = QR code : c; Email = Text message : c
  `),

  s('brands', 'Brands', '🏷️', `
    Apple, Samsung, OnePlus, Xiaomi, Vivo, Oppo, Realme, Nokia, Motorola
    Nike, Adidas, Puma, Reebok, Skechers, Bata
    Coca-Cola, Pepsi
    Amazon, Flipkart, Myntra, Meesho, Daraz, Ajio
    Zomato, Swiggy, Foodmandu, Blinkit, Zepto
    Uber, Ola, Rapido, Pathao, inDrive
    Google, Microsoft, Meta, Tesla, IBM, Intel
    Netflix, Amazon Prime Video, Disney+ Hotstar, JioCinema, YouTube, Spotify
    Maruti Suzuki, Hyundai, Tata Motors, Mahindra, Kia
    Toyota, Honda, Nissan, Suzuki
    BMW, Mercedes-Benz, Audi, Porsche, Ferrari, Lamborghini
    Royal Enfield, Bajaj, Hero, TVS, Yamaha, KTM
    Amul, Mother Dairy, Nestlé, Britannia, Parle, Haldiram's
    Starbucks, Café Coffee Day, Costa Coffee, Third Wave Coffee
    Gucci, Louis Vuitton, Prada, Chanel, Versace
    Zara, H&M, Uniqlo, Westside, Max Fashion
    Lego, Hot Wheels, Funskool, Barbie
    IKEA, Pepperfry, Urban Ladder
  `, `
    Apple = Samsung : c; Nike = Adidas : c; Coca-Cola = Pepsi : x; Amazon = Flipkart : c; Zomato = Swiggy : x
    Uber = Ola : x; Netflix = Amazon Prime Video : c; Starbucks = Café Coffee Day : c; Zara = H&M : x; BMW = Mercedes-Benz : x
    Amul = Mother Dairy : x; Pathao = Uber : c; Ferrari = Lamborghini : x; Royal Enfield = Harley-Davidson : c; Lego = Minecraft : f
    Blinkit = Zepto : x; Daraz = Amazon : c
  `),

  s('science', 'Science', '🔬', `
    Atom, Molecule, Electron, Proton, Neutron, Nucleus
    Cell, DNA, RNA, Gene, Chromosome, Protein
    Photosynthesis, Respiration, Digestion, Evolution
    Acid, Base, Salt, pH scale, Litmus paper
    Oxygen, Hydrogen, Nitrogen, Carbon dioxide, Helium
    Microscope, Telescope, Test tube, Beaker, Bunsen burner, Petri dish
    Bacteria, Virus, Fungi, Algae, Amoeba
    Heart, Lungs, Brain, Liver, Kidney, Stomach
    Vaccine, Antibiotic, Enzyme, Hormone
    Fossil, Dinosaur, Extinction
    Charles Darwin, Isaac Newton, Albert Einstein, Marie Curie, Nikola Tesla, Thomas Edison
    Periodic table, Element, Compound, Mixture
    Gold, Silver, Iron, Copper, Aluminium, Mercury
    Experiment, Hypothesis, Theory, Observation
  `, `
    Atom = Molecule : c; Electron = Proton : c; DNA = RNA : x; Acid = Base : c; Microscope = Telescope : c
    Bacteria = Virus : c; Isaac Newton = Albert Einstein : c; Nikola Tesla = Thomas Edison : c; Vaccine = Antibiotic : c
    Gold = Silver : c; Hypothesis = Theory : x; Heart = Brain : c; Helium = Balloon : f; Fungi = Mushroom : x
  `),

  s('physics', 'Physics', '⚛️', `
    Gravity, Magnetism, Friction, Inertia, Momentum
    Force, Energy, Power, Work, Pressure
    !Speed, Velocity, Acceleration
    Distance, Displacement
    Light, Sound, Heat, Temperature, Electricity, Radiation
    Reflection, Refraction, Diffraction, Dispersion
    Mass, Weight, Volume, Density
    Quantum mechanics, Relativity, String theory
    Newton's laws, Ohm's law, Archimedes' principle, Pascal's law
    Lens, Mirror, Prism
    Magnet, Compass, Electromagnet, Generator, Motor, Transformer
    Circuit, Battery, Resistor, Switch, Fuse, Wire
    Kinetic energy, Potential energy, Nuclear energy, Solar energy
    Wave, Frequency, Wavelength, Amplitude
    Thermometer, Ammeter, Voltmeter, Barometer, Speedometer
    Pendulum, Lever, Pulley, Inclined plane, Wheel and axle, Screw
  `, `
    Speed = Velocity : x; Mass = Weight : x; Reflection = Refraction : x; Heat = Temperature : x; Distance = Displacement : x
    Frequency = Wavelength : c; Ammeter = Voltmeter : x; Lens = Prism : c; Kinetic energy = Potential energy : x
    Gravity = Magnetism : c; Generator = Motor : x; Relativity = Quantum mechanics : h; Work = Power : t
  `),

  s('astronomy', 'Astronomy', '🔭', `
    Sun, Moon, Star
    Comet, Asteroid, Meteor, Meteorite
    Mercury, Venus, Earth, Mars
    Jupiter, Saturn, Uranus, Neptune
    Pluto, Ceres, Eris
    Galaxy, Milky Way, Andromeda, Nebula, Constellation
    Black hole, Wormhole, Neutron star, Supernova, Quasar
    Solar eclipse, Lunar eclipse, Full moon, New moon, Blue moon, Supermoon
    Orion, Saptarishi, Ursa Major, Cassiopeia, Scorpius
    Observatory, Planetarium, Hubble telescope, James Webb telescope
    Big Bang, Dark matter, Dark energy, Light year, Redshift
    Aurora, Shooting star, Zodiac
  `, `
    Earth = Mars : c; Moon = Sun : c; Jupiter = Saturn : c; Uranus = Neptune : x; Comet = Asteroid : c; Meteor = Meteorite : x
    Solar eclipse = Lunar eclipse : x; Galaxy = Nebula : c; Milky Way = Andromeda : c; Black hole = Wormhole : c
    Hubble telescope = James Webb telescope : x; Pluto = Moon : f; Milky Way = Galaxy chocolate : f; Dark matter = Dark energy : h
  `),

  s('space', 'Space exploration', '🚀', `
    Astronaut, Cosmonaut, Taikonaut
    NASA, ISRO, ESA, SpaceX, Roscosmos, JAXA
    Space shuttle, Space station, Satellite, Rover, Lander, Space probe
    Chandrayaan, Mangalyaan, Aditya-L1, Gaganyaan
    Apollo 11, Voyager, Curiosity rover, Sputnik
    Neil Armstrong, Buzz Aldrin, Yuri Gagarin, Kalpana Chawla, Rakesh Sharma, Sunita Williams
    Spacesuit, Helmet, Oxygen tank, Zero gravity, Space food
    Launch pad, Countdown, Mission control, Orbit, Re-entry, Splashdown
    Alien, UFO, Martian, Extraterrestrial
    Moon landing, Spacewalk, Space tourism, Mars colony
  `, `
    Astronaut = Cosmonaut : x; NASA = ISRO : c; Chandrayaan = Mangalyaan : c; Neil Armstrong = Buzz Aldrin : x
    Yuri Gagarin = Neil Armstrong : c; Kalpana Chawla = Sunita Williams : c; Alien = UFO : c; Rover = Lander : c
    Satellite = Space station : c; Spacewalk = Moonwalk : t; SpaceX = NASA : c
  `),

  s('nature', 'Nature', '🌿', `
    Mountain, Hill, Valley, Cliff, Plateau, Cave
    River, Stream, Canal
    Lake, Pond, Lagoon
    Ocean, Sea, Bay, Gulf
    Waterfall, Spring, Geyser
    Forest, Jungle, Rainforest, Woods
    Desert, Oasis, Sand dune
    Rain, Snow, Hail, Fog, Mist, Drizzle
    Thunder, Lightning, Storm, Cyclone, Tornado, Hurricane
    Volcano, Earthquake, Tsunami, Landslide, Flood, Avalanche
    Tree, Bush, Grass, Moss, Fern
    Rose, Lotus, Sunflower, Marigold, Jasmine, Tulip, Orchid, Lily, Rhododendron
    Sunrise, Sunset, Rainbow, Twilight, Dawn, Dusk
    Island, Beach, Peninsula, Coast
    Glacier, Iceberg, Snowflake
    Leaf, Branch, Root, Seed, Bark
  `, `
    Mountain = Hill : c; Lake = Pond : x; Ocean = Sea : x; Forest = Jungle : x; Fog = Mist : x; Thunder = Lightning : x
    Cyclone = Hurricane : x; Tornado = Cyclone : c; Sunrise = Sunset : x; Dawn = Dusk : x; Glacier = Iceberg : x
    Earthquake = Tsunami : c; Volcano = Mountain : t
  `, ['kids']),

  s('sports', 'Sports', '⚽', `
    Cricket, Baseball, Softball
    Football, Rugby, American football, Futsal
    Tennis, Badminton, Table tennis, Squash, Pickleball
    Basketball, Volleyball, Netball, Handball, Throwball
    Hockey, Ice hockey, Polo
    Kabaddi, Kho-kho, Gilli-danda, Lagori
    Chess, Carrom, Snooker, Pool, Billiards
    Swimming, Diving, Water polo, Surfing, Rowing
    Boxing, Wrestling, Judo, Karate, Taekwondo, MMA
    Marathon, Sprint, Hurdles, Relay race
    Long jump, High jump, Pole vault, Triple jump
    Javelin throw, Shot put, Discus throw, Hammer throw
    Cycling, Skating, Skateboarding, Skiing, Snowboarding
    Golf, Archery, Shooting, Darts, Bowling
    Formula 1, MotoGP, Rally, Drag racing
    Gymnastics, Yoga, Weightlifting, Bodybuilding
  `, `
    Cricket = Football : c; Badminton = Tennis : c; Kabaddi = Kho-kho : x; Snooker = Billiards : x; Pool = Billiards : x
    Boxing = Wrestling : c; Judo = Karate : x; Skiing = Snowboarding : x; Long jump = High jump : x; Javelin throw = Discus throw : c
    Archery = Shooting : c; Cricket = Baseball : x; Hockey = Ice hockey : c; Football = Rugby : c; Darts = Archery : f
    Table tennis = Tennis : c; Squash = Tennis : c; Pickleball = Badminton : c; Basketball = Volleyball : c; Netball = Basketball : x
    Handball = Volleyball : c; Throwball = Volleyball : x; Polo = Hockey : c; Gilli-danda = Lagori : c; Chess = Carrom : c
    Swimming = Diving : c; Water polo = Swimming : c; Surfing = Rowing : c; Rowing = Kayaking : x; Taekwondo = Karate : x; MMA = Boxing : c
    Marathon = Sprint : c; Hurdles = Sprint : c; Relay race = Sprint : c; Pole vault = High jump : c; Triple jump = Long jump : x
    Shot put = Discus throw : c; Hammer throw = Shot put : c; Skating = Skateboarding : x; Formula 1 = MotoGP : c; Rally = Drag racing : c
    Gymnastics = Yoga : c; Weightlifting = Bodybuilding : x
  `, ['kids']),

  s('hobbies', 'Hobbies', '🎨', `
    Reading, Writing, Journaling, Blogging, Poetry
    Painting, Drawing, Sketching, Calligraphy, Pottery, Origami
    Singing, Dancing, Playing guitar, Beatboxing, Karaoke
    Cooking, Baking, Gardening, Knitting, Embroidery
    Photography, Videography, Vlogging, Video editing
    Travelling, Trekking, Hiking, Camping, Backpacking
    Gaming, Puzzles, Sudoku, Crossword, Rubik's cube
    Fishing, Bird watching, Stargazing, Kite flying
    Collecting stamps, Collecting coins, Thrifting
    Jogging, Gym, Yoga, Meditation
    Volunteering, Learning languages
    Binge-watching, Podcasting, Meme making, Online shopping
  `, `
    Trekking = Hiking : x; Painting = Drawing : c; Singing = Dancing : c; Cooking = Baking : c; Knitting = Embroidery : c
    Sudoku = Crossword : c; Photography = Videography : x; Collecting stamps = Collecting coins : x; Bird watching = Stargazing : c
    Yoga = Meditation : c; Binge-watching = Online shopping : m
  `),

  s('clothing', 'Clothing', '👕', `
    Shirt, T-shirt, Polo shirt, Blouse, Top
    Jeans, Trousers, Chinos, Cargo pants
    Shorts, Pyjamas, Track pants, Boxers
    Leggings, Palazzo, Salwar, Churidar, Dhoti, Lungi
    Saree, Lehenga, Anarkali, Gown, Ghagra
    Kurta, Sherwani, Bandhgala, Nehru jacket, Pathani suit
    Jacket, Blazer, Coat, Overcoat
    Hoodie, Sweater, Sweatshirt, Cardigan
    Raincoat, Windcheater, Poncho
    Sneakers, Sports shoes, Canvas shoes
    Sandals, Slippers, Flip-flops, Chappals, Kolhapuri chappal
    Boots, Heels, Loafers, Oxfords, Mojari
    Cap, Hat, Beanie, Bandana
    Turban, Pagdi, Dhaka topi, Gandhi topi
    Scarf, Muffler, Stole, Dupatta, Shawl
    Socks, Stockings, Gloves, Mittens
    Tie, Bow tie, Belt, Suspenders
    Watch, Bracelet, Ring, Necklace, Earrings, Anklet
    Sunglasses, Spectacles, Contact lenses
  `, `
    Shirt = T-shirt : c; Jeans = Trousers : c; Saree = Lehenga : c; Kurta = Sherwani : c; Hoodie = Sweater : c
    Scarf = Muffler : x; Socks = Stockings : c; Slippers = Flip-flops : x; Sneakers = Sports shoes : x; Tie = Bow tie : x
    Gloves = Mittens : x; Sunglasses = Spectacles : c; Cap = Hat : x; Dupatta = Stole : x; Shorts = Boxers : t; Dhoti = Lungi : x
  `, ['kids']),

  s('school', 'School things', '✏️', `
    Pen, Pencil, Fountain pen, Gel pen
    Marker, Highlighter, Crayon, Sketch pen, Colour pencil
    Eraser, Sharpener, Scale, Protractor, Compass, Set square
    Notebook, Textbook, Diary, Register, Rough copy, Workbook
    School bag, Lunch box, Water bottle, Pencil box
    Blackboard, Chalk, Duster, Whiteboard
    Uniform, School tie, ID card, School shoes
    Report card, Exam, Homework, Assignment, Project, Test
    Bench, Classroom, Staff room, Library, Playground, Assembly
    Globe, Map, Atlas, Chart paper
    Glue, Scissors, Stapler, Tape, Paper clip
    School bell, School bus, Class monitor, PT period
  `, `
    Pen = Pencil : c; Eraser = Sharpener : c; Notebook = Textbook : c; Blackboard = Whiteboard : x; Chalk = Marker : c
    Homework = Assignment : x; Exam = Test : x; Glue = Tape : c; Globe = Map : c; Protractor = Compass : c
    Crayon = Colour pencil : x; Report card = Exam : c; PT period = Assembly : c
  `, ['kids']),

  s('college', 'College things', '🎒', `
    Lab coat, Apron, Safety goggles, Lab manual, Lab record, Practical file
    Drafter, Mini drafter, T-square, Drawing board
    Scientific calculator, Graph paper, Log table
    Electric kettle, Induction plate, Extension cord, Study lamp, Mini fridge
    Assignment file, Spiral binding, Printout, Project report
    Canteen coupon, Mess card, Meal token
    Lanyard, Formal shirt, Resume folder
    Laptop bag, Charger, Power bank, Pen drive
    Fest T-shirt, Club badge, Certificate, Medal, Trophy
    ID card, Library card, Hostel key, Bus pass
  `, `
    Lab coat = Apron : x; Drafter = Mini drafter : x; Scientific calculator = Log table : c; ID card = Library card : c
    Mess card = Canteen coupon : x; Electric kettle = Induction plate : c; Spiral binding = Project report : c
    Certificate = Trophy : c; Lab record = Practical file : x
  `),

  s('common', 'Common words', '🗓️', `
    Morning, Afternoon, Evening, Night, Midnight, Noon
    Monday, Tuesday, Wednesday, Thursday
    Friday, Saturday, Sunday
    Breakfast, Lunch, Dinner, Brunch, Snack time
    Home, Office, Market, Park
    Money, Wallet, Purse, Coin, Banknote, ATM
    Phone call, Message, Selfie, Alarm
    Queue, Traffic jam, Signal, Horn, Pothole
    Holiday, Weekend, Vacation, Day off, Sick leave
    Birthday, Anniversary, Party, Wedding, Reunion
    Shopping, Groceries, Bill, Receipt, Discount, Sale
    Sleep, Nap, Dream, Nightmare, Snore, Yawn
    Laugh, Smile, Cry, Shout, Whisper
    Summer, Winter, Monsoon, Spring, Autumn
    Gift, Surprise, Secret, Promise
    Late, Early, On time, Deadline
  `, `
    Breakfast = Lunch : c; Morning = Evening : c; Monday = Friday : c; Saturday = Sunday : x; Wallet = Purse : x
    Laugh = Cry : c; Shout = Whisper : c; Summer = Winter : c; Birthday = Anniversary : c; Gift = Surprise : c
    Sleep = Nap : x; Dream = Nightmare : c; Holiday = Vacation : x; Queue = Traffic jam : m; Brunch = Breakfast : x
  `, ['kids']),
])
