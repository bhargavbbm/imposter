import { category } from './dsl'

export default category('food', 'Food & drinks', '🍛', 'From momo and phuchka to sushi and tiramisu', (s) => [
  s('indian', 'Indian food', '🍛', `
    Butter chicken, Chicken tikka masala, Tandoori chicken, Chicken 65
    Biryani, Pulao, Khichdi, Jeera rice
    Paneer butter masala, Palak paneer, Shahi paneer, Kadai paneer, Paneer tikka
    Dal makhani, Dal tadka, Rajma, Chole
    Naan, Roti, Paratha, Kulcha, Puri, Bhatura
    Dosa, Idli, Vada, Uttapam
    Samosa, Pakora, Kachori, Bhaji
    Gulab jamun, Rasgulla, Jalebi, Kheer, Halwa
    Rogan josh, Mutton curry, Keema, Nihari
    Fish curry, Prawn masala, Fish fry
    Aloo gobi, Bhindi masala, Baingan bharta, Aloo matar, Mix veg
    Raita, Papad, Achaar, Chutney, Salad
  `, `
    Biryani = Pulao : x; Naan = Roti : c; Butter chicken = Paneer butter masala : t; Rajma = Chole : c
    Samosa = Kachori : c; Dal makhani = Dal tadka : x; Gulab jamun = Rasgulla : c; Raita = Chutney : m
    Paneer tikka = Chicken tikka masala : t; Kulcha = Bhatura : c; Dosa = Uttapam : c
  `, ['india']),

  s('desi', 'Desi home food', '🍲', `
    Dal chawal, Rajma chawal, Kadhi chawal, Chole chawal
    Aloo paratha, Gobi paratha, Paneer paratha, Methi thepla, Mooli paratha
    Poha, Upma, Sabudana khichdi, Dalia
    Maggi, Bread omelette, Bread pakora, Egg bhurji, Masala toast
    Curd rice, Lemon rice, Tadka rice
    Ghee, Makhan, Dahi, Malai
    Aloo sabzi, Bhindi fry, Lauki sabzi, Tinda, Karela
    Chai and biscuits, Rusk, Mathri, Namak pare
    Sooji halwa, Gajar halwa, Sewaiyan, Kheer
  `, `
    Poha = Upma : c; Rajma chawal = Kadhi chawal : c; Aloo paratha = Gobi paratha : x; Lauki sabzi = Tinda : x
    Karela = Lauki sabzi : f; Rusk = Mathri : c; Sabudana khichdi = Dalia : c; Curd rice = Lemon rice : c
    Bread omelette = Egg bhurji : c; Ghee = Makhan : x; Maggi = Poha : t
  `, ['india', 'nepal']),

  s('bengali', 'Bengali food', '🐟', `
    Macher jhol, Shorshe ilish, Chingri malai curry, Bhetki paturi, Rui kalia
    Kosha mangsho, Kolkata biryani, Chicken rezala, Mutton chaap
    Luchi, Radhaballavi, Koraishutir kochuri, Porota
    Aloo posto, Shukto, Begun bhaja, Cholar dal, Labra
    Rosogolla, Sandesh, Mishti doi, Chomchom, Pantua, Langcha
    Kathi roll, Phuchka, Jhalmuri, Ghugni, Telebhaja
    Payesh, Patishapta, Pithe, Nolen gur
    Bhapa ilish, Ilish paturi, Doi maach
    Mochar ghonto, Dhokar dalna, Echorer dalna
  `, `
    Rosogolla = Sandesh : c; Luchi = Koraishutir kochuri : c; Phuchka = Jhalmuri : c; Shorshe ilish = Bhapa ilish : x
    Kosha mangsho = Chicken rezala : c; Shukto = Labra : c; Pantua = Langcha : x; Payesh = Patishapta : c
    Mishti doi = Sandesh : c; Rosogolla = Chomchom : c
  `, ['bengal']),

  s('nepali', 'Nepali food', '🥟', `
    Dal bhat, Thakali khana, Dhindo, Gundruk, Tarkari
    !Momo, Jhol momo, C-momo, Kothey momo, Fried momo
    Chowmein, Thukpa, Thenthuk, Keema noodles
    Sel roti, Malpuwa, Yomari, Anarasa
    Sekuwa, Choila, Sukuti, Bhutan, Taas
    Samay Baji, Bara, Wo, Chatamari, Kachila
    Aloo tama, Kwati, Gundruk ko jhol, Aloo dum
    Juju dhau, Lalmohan, Rasbari, Khuwa, Sikarni
    Timur ko chhop, Mula ko achar, Golbheda ko achar
    Chatpate, Panipuri, Bhuja, Bhatmas sadeko, Aloo chop
    Laphing, Shyaphaley, Tingmo
  `, `
    Bara = Wo : x; Jhol momo = C-momo : x; Chowmein = Thukpa : c; Sekuwa = Choila : c; Sel roti = Malpuwa : c
    Juju dhau = Sikarni : c; Dhindo = Dal bhat : c; Chatpate = Panipuri : c; Laphing = Shyaphaley : c
    Momo = Shyaphaley : c; Chatamari = Pizza : f; Yomari = Sel roti : m
  `, ['nepal']),

  s('north-indian', 'North Indian food', '🫓', `
    Chole bhature, Rajma chawal, Kadhi pakora, Aloo puri
    Butter chicken, Tandoori chicken, Afghani chicken, Malai tikka
    Sarson da saag, Makki di roti, Lassi, Pinni
    Dal makhani, Shahi paneer, Malai kofta, Navratan korma
    Amritsari kulcha, Stuffed naan, Lachha paratha, Rumali roti
    Galouti kebab, Seekh kebab, Shami kebab, Kakori kebab
    Nihari, Rogan josh, Yakhni, Gushtaba
    Dal baati churma, Gatte ki sabzi, Ker sangri, Laal maas
    Litti chokha, Sattu paratha, Thekua, Dal puri
    Bedmi puri, Nagori halwa, Aloo tikki
    Petha, Ghewar, Rabri, Imarti, Balushahi
  `, `
    Chole bhature = Aloo puri : c; Sarson da saag = Makki di roti : c; Galouti kebab = Kakori kebab : x
    Dal baati churma = Litti chokha : c; Petha = Ghewar : m; Malai kofta = Navratan korma : c
    Butter chicken = Tandoori chicken : c; Rumali roti = Lachha paratha : c
  `, ['india']),

  s('south-indian', 'South Indian food', '🥥', `
    Masala dosa, Plain dosa, Rava dosa, Set dosa, Pesarattu, Neer dosa
    Idli, Rava idli, Uttapam, Paniyaram
    Medu vada, Masala vada, Bonda, Mysore bonda
    Sambar, Rasam, Avial, Kootu, Poriyal
    Hyderabadi biryani, Chettinad chicken, Kerala fish curry, Andhra chilli chicken, Malabar parotta
    Curd rice, Lemon rice, Puliyogare, Bisi bele bath, Ven pongal
    Filter coffee, Neer mor, Payasam, Mysore pak, Kesari bath
    Puttu, Idiyappam, Kadala curry, Appam
    Coconut chutney, Tomato chutney, Gunpowder podi, Avakaya pickle
    Banana chips, Murukku, Mixture, Thattai
    Sadya, Banana leaf meal, Mini meals
  `, `
    Masala dosa = Rava dosa : x; Sambar = Rasam : c; Idli = Idiyappam : t; Puttu = Appam : c
    Mysore pak = Payasam : m; Lemon rice = Curd rice : c; Coconut chutney = Tomato chutney : x
    Murukku = Mixture : c; Idli = Medu vada : c; Ven pongal = Upma : c
  `, ['india']),

  s('street-food', 'Street food', '🛺', `
    !Pani puri, Golgappa, Phuchka, Gupchup, Batasha
    Bhel puri, Sev puri, Dahi puri, Papdi chaat, Aloo tikki chaat, Ragda pattice
    Vada pav, Pav bhaji, Misal pav, Dabeli, Bun maska
    Samosa, Kachori, Aloo bonda, Bread pakora
    Momos, Chowmein, Spring roll, Manchurian, Chilli potato
    Kathi roll, Frankie, Shawarma, Egg roll
    Chole kulche, Ram ladoo, Daulat ki chaat, Fruit chaat
    Jalebi, Kulfi, Gola, Rabri falooda, Matka kulfi
    Bhutta, Shakarkandi chaat, Roasted peanuts, Jhalmuri, Chana jor garam
    Seekh kebab roll, Tandoori momos, Malai chaap
    Bombay sandwich, Grilled sandwich, Masala corn
  `, `
    Pani puri = Golgappa : x; Vada pav = Dabeli : c; Pav bhaji = Misal pav : c; Kathi roll = Frankie : x
    Bhel puri = Sev puri : x; Momos = Chowmein : c; Kulfi = Gola : c; Bhutta = Shakarkandi chaat : c
    Chole kulche = Ram ladoo : m; Vada pav = Burger : f
    Dahi puri = Papdi chaat : c; Aloo tikki chaat = Ragda pattice : c; Samosa = Kachori : c
    Bread pakora = Aloo bonda : c; Spring roll = Egg roll : c; Manchurian = Chilli potato : c; Shawarma = Kathi roll : c; Jhalmuri = Bhel puri : c
    Roasted peanuts = Chana jor garam : c; Bombay sandwich = Grilled sandwich : x; Masala corn = Bhutta : c; Tandoori momos = Momos : c
    Malai chaap = Soya chaap : x; Matka kulfi = Kulfi : x; Dabeli = Pav bhaji : c
  `, ['india', 'nepal']),

  s('chinese', 'Chinese food', '🥡', `
    Hakka noodles, Chowmein, Schezwan noodles, Lo mein, Chop suey
    Fried rice, Schezwan fried rice, Burnt garlic fried rice, Egg fried rice
    Manchurian, Chilli chicken, Chilli paneer, Dragon chicken, Honey chilli potato
    Dim sum, Dumplings, Wontons, Bao, Siu mai, Xiaolongbao
    Spring rolls, Egg rolls, Prawn toast
    Peking duck, Kung Pao chicken, Sweet and sour chicken, Mapo tofu, General Tso's chicken
    Hot and sour soup, Manchow soup, Sweetcorn soup, Wonton soup
    Hot pot, Congee, Char siu
    Fortune cookie, Mooncake, Egg tart, Sesame balls
  `, `
    Hakka noodles = Chowmein : x; Manchurian = Chilli chicken : c; Dim sum = Dumplings : x
    Manchow soup = Hot and sour soup : c; Spring rolls = Egg rolls : x; Kung Pao chicken = General Tso's chicken : c
    Fortune cookie = Mooncake : c; Chilli chicken = Chilli paneer : x; Dumplings = Momo : x
  `),

  s('italian', 'Italian food', '🍝', `
    Pizza, Calzone, Focaccia, Bruschetta, Garlic bread
    Margherita, Pepperoni pizza, Quattro Formaggi, Diavola, Hawaiian pizza
    !Spaghetti, Penne, Fusilli, Macaroni, Fettuccine, Linguine, Farfalle
    Lasagna, Ravioli, Tortellini, Gnocchi, Cannelloni
    Carbonara, Alfredo, Arrabbiata, Pesto, Bolognese, Aglio e olio
    Risotto, Polenta, Minestrone, Osso buco
    Tiramisu, Panna cotta, Cannoli, Gelato, Affogato
    Mozzarella, Parmesan, Ricotta, Burrata, Gorgonzola
    Espresso, Cappuccino, Macchiato
    Prosciutto, Salami, Mortadella, Pancetta
    Caprese salad, Antipasto, Arancini
  `, `
    Penne = Fusilli : x; Lasagna = Ravioli : c; Pesto = Arrabbiata : c; Tiramisu = Panna cotta : c
    Mozzarella = Burrata : x; Risotto = Polenta : c; Carbonara = Alfredo : c; Calzone = Pizza : x
    Hawaiian pizza = Margherita : t; Gelato = Affogato : c
  `),

  s('japanese', 'Japanese food', '🍣', `
    Sushi, Sashimi, Maki, Nigiri, Temaki, California roll
    Ramen, Udon, Soba, Yakisoba
    Tempura, Tonkatsu, Karaage, Katsu curry
    Miso soup, Dashi, Tofu, Edamame
    Teriyaki, Yakitori, Yakiniku, Shabu-shabu, Sukiyaki
    Onigiri, Bento, Donburi, Gyudon, Katsudon
    Mochi, Dorayaki, Taiyaki, Matcha ice cream, Dango
    Takoyaki, Okonomiyaki, Gyoza, Monjayaki
    Wasabi, Soy sauce, Pickled ginger, Nori
    Sake, Matcha, Ramune, Genmaicha
  `, `
    Sushi = Sashimi : x; Ramen = Udon : c; Udon = Soba : x; Tempura = Tonkatsu : c; Mochi = Dorayaki : c
    Takoyaki = Okonomiyaki : c; Wasabi = Pickled ginger : c; Gyoza = Momo : c; Yakitori = Teriyaki : t
  `),

  s('fast-food', 'Fast food', '🍔', `
    Burger, Hot dog, Sandwich, Sub, Wrap
    Pizza, Garlic bread, Cheese burst pizza
    French fries, Potato wedges, Hash browns, Onion rings, Peri peri fries
    Fried chicken, Chicken nuggets, Chicken wings, Popcorn chicken, Chicken strips
    McDonald's, Burger King, KFC, Subway, Domino's, Pizza Hut, Wendy's, Taco Bell
    Tacos, Burritos, Nachos, Quesadilla
    Milkshake, Cola, McFlurry, Sundae
    McAloo Tikki, Big Mac, Whopper, Zinger
    Ketchup, Mayonnaise, Mustard, Peri peri sauce, Cheese dip
  `, `
    Pizza = Burger : c; McDonald's = Burger King : x; Domino's = Pizza Hut : x; KFC = McDonald's : c
    Big Mac = Whopper : x; French fries = Potato wedges : c; Ketchup = Mayonnaise : c; Tacos = Burritos : c
    Hot dog = Sandwich : t; Chicken nuggets = Popcorn chicken : x; McAloo Tikki = Zinger : c
  `),

  s('desserts', 'Desserts', '🍨', `
    Ice cream, Kulfi, Gelato, Frozen yogurt, Sorbet
    Cake, Cupcake, Muffin, Brownie, Pastry, Cheesecake
    Gulab jamun, Rasgulla, Rasmalai, Chamcham, Kala jamun
    Jalebi, Imarti, Balushahi, Ghewar
    Kheer, Phirni, Payasam, Rice pudding, Sewaiyan
    Ladoo, Barfi, Peda, Kaju katli, Mysore pak, Soan papdi
    Gajar halwa, Sooji halwa, Moong dal halwa, Badam halwa
    Donut, Churros, Waffle, Pancake, Crepe
    Tiramisu, Panna cotta, Pudding, Custard, Crème brûlée
    Chocolate, Fudge, Truffle, Mousse
    Apple pie, Tart, Banoffee pie
    Baklava, Kunafa, Turkish delight
  `, `
    Ice cream = Kulfi : c; Gulab jamun = Kala jamun : x; Rasgulla = Rasmalai : c; Jalebi = Imarti : x; Kheer = Phirni : x
    Kaju katli = Soan papdi : c; Waffle = Pancake : c; Muffin = Cupcake : x; Brownie = Fudge : c
    Kheer = Payasam : x; Ladoo = Modak : c; Donut = Bagel : t; Tiramisu = Cheesecake : c
    Rasgulla = Chamcham : c; Rasmalai = Chamcham : c; Barfi = Peda : c; Mysore pak = Soan papdi : c; Gajar halwa = Moong dal halwa : c
    Sewaiyan = Kheer : c; Gelato = Ice cream : x; Sorbet = Frozen yogurt : c
    Cupcake = Pastry : c; Churros = Donut : c; Crepe = Pancake : x; Panna cotta = Pudding : c; Custard = Pudding : x
    Crème brûlée = Custard : c; Truffle = Fudge : c; Mousse = Pudding : c; Apple pie = Tart : c; Baklava = Kunafa : c
  `),

  s('snacks', 'Snacks', '🍿', `
    Lays, Kurkure, Bingo, Pringles, Doritos, Uncle Chipps
    Aloo bhujia, Moong dal, Khatta meetha, Navratan mix, Chakli
    Popcorn, Makhana, Peanuts, Roasted chana, Trail mix
    Parle-G, Good Day, Marie biscuit, Oreo, Hide & Seek, Bourbon, Monaco, Krackjack
    Maggi, Wai Wai, Yippee, Top Ramen, Cup noodles
    KitKat, Dairy Milk, Five Star, Munch, Snickers, Perk
    Rusk, Cake rusk, Khari, Toast, Bread butter
    Samosa, Kachori, Pakora, Spring roll, Cutlet
  `, `
    Maggi = Wai Wai : c; Lays = Kurkure : c; Parle-G = Marie biscuit : c; Oreo = Bourbon : c; Five Star = Munch : c
    Hide & Seek = Good Day : c; Popcorn = Makhana : c; Rusk = Khari : c; Krackjack = Monaco : x; KitKat = Perk : x
    Dairy Milk = Five Star : c; Pringles = Lays : x
  `),

  s('fruits', 'Fruits', '🍎', `
    Apple, Pear, Guava, Peach, Plum, Apricot
    Mango, Papaya, Pineapple, Jackfruit, Chikoo
    Banana, Plantain
    Orange, Mandarin, Lemon, Lime, Grapefruit, Mosambi
    Strawberry, Raspberry, Blueberry, Blackberry, Cranberry, Mulberry
    Grapes, Cherry, Litchi, Rambutan, Longan
    Watermelon, Muskmelon, Cantaloupe, Honeydew
    Pomegranate, Dragon fruit, Kiwi, Passion fruit, Fig, Avocado
    Coconut, Dates, Tamarind, Amla, Jamun, Ber
    Custard apple, Star fruit, Wood apple, Kokum
  `, `
    Mango = Papaya : c; Watermelon = Muskmelon : c; Litchi = Rambutan : x; Strawberry = Raspberry : c
    Lemon = Lime : x; Jamun = Blueberry : t; Apple = Pear : c; Orange = Mandarin : x; Banana = Plantain : x
    Custard apple = Apple : t; Jackfruit = Durian : c; Pineapple = Pine cone : f
  `, ['kids']),

  s('vegetables', 'Vegetables', '🥕', `
    Potato, Sweet potato, Yam, Taro
    Onion, Garlic, Ginger, Shallot, Spring onion, Leek
    Tomato, Capsicum, Bell pepper, Chilli, Jalapeño
    Carrot, Radish, Beetroot, Turnip
    Spinach, Methi, Sarson, Lettuce, Cabbage, Kale
    Cauliflower, Broccoli, Brussels sprouts, Kohlrabi
    Peas, Green beans, Gawar, Broad beans, Corn
    Cucumber, Zucchini, Lauki, Turai, Karela, Pumpkin, Ash gourd
    Brinjal, Bhindi, Drumstick, Raw banana
    Mushroom, Baby corn, Asparagus, Celery
  `, `
    Potato = Sweet potato : c; Cauliflower = Broccoli : c; Carrot = Radish : c; Cucumber = Zucchini : t
    Spinach = Methi : c; Onion = Shallot : x; Capsicum = Bell pepper : x; Lauki = Turai : c; Brinjal = Bhindi : m
    Karela = Broccoli : f; Mushroom = Umbrella : f
  `, ['kids']),

  s('drinks', 'Drinks', '🥤', `
    !Tea, Chai, Masala chai, Cutting chai
    Coffee, Espresso, Cappuccino, Latte, Cold coffee, Filter coffee
    Green tea, Lemon tea, Iced tea, Butter tea
    Lassi, Chaas, Milkshake, Smoothie, Falooda
    Coca-Cola, Pepsi, Thums Up, Sprite, Fanta, Limca, Mountain Dew
    Maaza, Frooti, Slice, Apple juice, Sugarcane juice
    Nimbu pani, Jaljeera, Aam panna, Shikanji, Kokum sharbat, Rooh Afza
    Coconut water, Mineral water, Soda, Tonic water
    Hot chocolate, Bournvita, Horlicks, Complan, Boost
    Red Bull, Monster, Sting, Glucon-D, ORS
    Kombucha, Cold brew, Bubble tea, Matcha latte
  `, `
    Tea = Coffee : c; Coca-Cola = Pepsi : x; Thums Up = Coca-Cola : x; Maaza = Frooti : x; Bournvita = Horlicks : x
    Lassi = Chaas : c; Nimbu pani = Shikanji : x; Hot chocolate = Cold coffee : t; Red Bull = Monster : x
    Sugarcane juice = Coconut water : c; Butter tea = Tea : c; Glucon-D = ORS : c
    Cappuccino = Latte : x; Espresso = Filter coffee : c; Cold coffee = Cold brew : c; Green tea = Lemon tea : c; Iced tea = Lemon tea : c
    Sprite = 7Up : x; Fanta = Mirinda : x; Limca = Sprite : c; Mountain Dew = Sprite : c; Jaljeera = Shikanji : c; Aam panna = Jaljeera : c
    Rooh Afza = Kokum sharbat : c; Milkshake = Smoothie : c; Falooda = Milkshake : c; Mineral water = Soda : c; Bubble tea = Matcha latte : c
    Complan = Boost : x; Sting = Red Bull : x; Apple juice = Orange juice : c; Soda = Tonic water : c
  `, ['kids']),

  s('international', 'World cuisines', '🌮', `
    Tacos, Burritos, Nachos, Enchiladas, Guacamole
    Hummus, Falafel, Shawarma, Pita bread, Baba ganoush
    Doner kebab, Baklava, Turkish delight, Lahmacun, Pide
    Pad Thai, Green curry, Tom yum, Massaman curry, Som tam
    Pho, Banh mi, Bun cha, Goi cuon
    Kimchi, Bibimbap, Bulgogi, Tteokbokki, Korean fried chicken, Ramyeon
    Croissant, Baguette, Crêpe, Ratatouille, Quiche, Macaron
    Paella, Tapas, Churros, Gazpacho, Tortilla española
    Fish and chips, Full English breakfast, Shepherd's pie, Sunday roast, Scones
    Mac and cheese, BBQ ribs, Pancakes, Apple pie, Buffalo wings
    Moussaka, Gyros, Souvlaki, Tzatziki, Greek salad
    Nasi goreng, Satay, Rendang, Laksa
    Jollof rice, Injera, Bunny chow, Tagine, Couscous
    Pierogi, Goulash, Borscht, Schnitzel, Bratwurst, Pretzel
  `, `
    Tacos = Burritos : c; Hummus = Falafel : c; Pad Thai = Pho : c; Croissant = Baguette : c; Gyros = Shawarma : x
    Doner kebab = Shawarma : x; Bibimbap = Bulgogi : c; Fish and chips = Shepherd's pie : c; Paella = Biryani : t
    Kimchi = Sauerkraut : c; Ramyeon = Maggi : f; Tagine = Couscous : c
  `),
])
