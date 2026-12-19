import { category } from './dsl'

export default category('ent', 'Entertainment', '🎬', 'Films, shows, stars, music and games', (s) => [
  s('bollywood-actors', 'Bollywood actors', '🕺', `
    Shah Rukh Khan, Salman Khan, Aamir Khan, Saif Ali Khan
    Akshay Kumar, Ajay Devgn, Suniel Shetty, Sanjay Dutt
    Ranbir Kapoor, Ranveer Singh, Shahid Kapoor, Varun Dhawan, Sidharth Malhotra, Tiger Shroff
    Amitabh Bachchan, Dharmendra, Rajesh Khanna, Dev Anand, Dilip Kumar, Raj Kapoor
    Hrithik Roshan, Abhishek Bachchan, John Abraham, Arjun Rampal
    Nawazuddin Siddiqui, Irrfan Khan, Pankaj Tripathi, Manoj Bajpayee, Rajkummar Rao
    Ayushmann Khurrana, Vicky Kaushal, Kartik Aaryan, Aditya Roy Kapur
    Govinda, Mithun Chakraborty, Anil Kapoor, Jackie Shroff, Sunny Deol, Bobby Deol
    Paresh Rawal, Johnny Lever, Rajpal Yadav, Boman Irani, Anupam Kher
    Amrish Puri, Prem Chopra, Shakti Kapoor, Gulshan Grover
    Rishi Kapoor, Akshaye Khanna, Shatrughan Sinha, Vinod Khanna
  `, `
    Shah Rukh Khan = Salman Khan : c; Ranbir Kapoor = Ranveer Singh : t; Akshay Kumar = Akshaye Khanna : t
    Sunny Deol = Bobby Deol : x; Abhishek Bachchan = Amitabh Bachchan : c; Hrithik Roshan = Tiger Shroff : c
    Rishi Kapoor = Ranbir Kapoor : c; Shahid Kapoor = Shakti Kapoor : t; Govinda = Johnny Lever : f
    Amrish Puri = Amitabh Bachchan : m; Irrfan Khan = Nawazuddin Siddiqui : c
  `, ['india']),

  s('bollywood-actresses', 'Bollywood actresses', '💃', `
    Deepika Padukone, Priyanka Chopra, Katrina Kaif, Kareena Kapoor
    Alia Bhatt, Shraddha Kapoor, Kiara Advani, Kriti Sanon, Ananya Panday, Janhvi Kapoor, Sara Ali Khan
    Madhuri Dixit, Sridevi, Juhi Chawla, Kajol, Raveena Tandon, Karisma Kapoor
    Aishwarya Rai, Sushmita Sen, Rani Mukerji, Preity Zinta, Bipasha Basu
    Rekha, Hema Malini, Madhubala, Nargis, Waheeda Rehman, Meena Kumari, Zeenat Aman
    Vidya Balan, Kangana Ranaut, Taapsee Pannu, Tabu, Konkona Sen Sharma, Bhumi Pednekar
    Anushka Sharma, Sonam Kapoor, Parineeti Chopra, Sonakshi Sinha, Jacqueline Fernandez, Disha Patani
  `, `
    Kareena Kapoor = Karisma Kapoor : x; Priyanka Chopra = Parineeti Chopra : t; Sonam Kapoor = Sonakshi Sinha : t
    Aishwarya Rai = Sushmita Sen : c; Madhuri Dixit = Sridevi : c; Deepika Padukone = Katrina Kaif : c
    Alia Bhatt = Ananya Panday : c; Rekha = Hema Malini : c; Shraddha Kapoor = Shraddha Arya : t
    Kajol = Rani Mukerji : c; Janhvi Kapoor = Sara Ali Khan : x
  `, ['india']),

  s('bollywood-movies', 'Bollywood movies', '🎞️', `
    Sholay, Deewaar, Zanjeer, Don, Amar Akbar Anthony
    Dilwale Dulhania Le Jayenge, Kuch Kuch Hota Hai, Kabhi Khushi Kabhie Gham, Kal Ho Naa Ho, Mohabbatein
    3 Idiots, PK, Taare Zameen Par, Dangal, Lagaan
    Dil Chahta Hai, Zindagi Na Milegi Dobara, Rang De Basanti, Yeh Jawaani Hai Deewani, Wake Up Sid
    Munna Bhai MBBS, Lage Raho Munna Bhai, Hera Pheri, Phir Hera Pheri, Golmaal, Dhamaal, Andaz Apna Apna, Welcome
    Gangs of Wasseypur, Satya, Omkara, Haider, Maqbool
    Bajrangi Bhaijaan, Sultan, Tiger Zinda Hai, Dabangg, Wanted
    Jawan, Pathaan, Animal, War, Dhoom, Dhoom 2
    Krrish, Koi Mil Gaya, Ra.One, Mr. India
    Queen, English Vinglish, Piku, Kahaani, Chak De! India
    Devdas, Bajirao Mastani, Padmaavat, Jodhaa Akbar, Mughal-e-Azam
    Stree, Stree 2, Bhool Bhulaiyaa, Tumbbad, Munjya
    Barfi!, Rockstar, Tamasha, Jab We Met, Aashiqui 2
  `, `
    Hera Pheri = Phir Hera Pheri : x; Dhoom = Dhoom 2 : x; Krrish = Koi Mil Gaya : c
    Munna Bhai MBBS = Lage Raho Munna Bhai : x; Golmaal = Dhamaal : t; Stree = Stree 2 : x
    Bhool Bhulaiyaa = Stree : c; Lagaan = Chak De! India : c; Dangal = Chak De! India : c
    Pathaan = Jawan : c; Jab We Met = Dilwale Dulhania Le Jayenge : m; Sholay = Gabbar Is Back : f
    3 Idiots = Taare Zameen Par : c; Zindagi Na Milegi Dobara = Dil Chahta Hai : x; Mr. India = Krrish : c
    Sholay = Deewaar : c; Don = Zanjeer : c; Kuch Kuch Hota Hai = Kabhi Khushi Kabhie Gham : c; Kal Ho Naa Ho = Kuch Kuch Hota Hai : c
    Mohabbatein = Dilwale Dulhania Le Jayenge : c; PK = 3 Idiots : c; Rang De Basanti = Dil Chahta Hai : c
    Yeh Jawaani Hai Deewani = Zindagi Na Milegi Dobara : c; Wake Up Sid = Yeh Jawaani Hai Deewani : c; Andaz Apna Apna = Hera Pheri : c
    Welcome = Hera Pheri : c; Gangs of Wasseypur = Satya : c; Omkara = Maqbool : c; Haider = Omkara : c; Bajrangi Bhaijaan = Sultan : c
    Tiger Zinda Hai = Ek Tha Tiger : x; Dabangg = Wanted : c; War = Pathaan : c; Animal = Kabir Singh : c; Ra.One = Krrish : c
    Queen = English Vinglish : c; Piku = Queen : c; Bajirao Mastani = Padmaavat : c; Jodhaa Akbar = Mughal-e-Azam : c; Devdas = Bajirao Mastani : c
    Munjya = Stree : c; Tumbbad = Stree : c; Barfi! = Rockstar : c; Tamasha = Rockstar : c; Aashiqui 2 = Rockstar : c
  `, ['india']),

  s('bollywood-characters', 'Bollywood characters', '🦹', `
    Gabbar Singh, Mogambo, Shakaal, Kancha Cheena, Alauddin Khilji, Crime Master Gogo
    Jai, Veeru, Basanti, Thakur, Sambha, Kaalia
    Raj Malhotra, Rahul, Prem, Vijay Dinanath Chauhan
    Munna Bhai, Circuit, Dr. Asthana
    Raju, Shyam, Baburao Ganpatrao Apte, Kachra Seth
    Rancho, Farhan, Raju Rastogi, Chatur, Virus
    Geet, Aditya, Naina, Bunny, Poo, Anjali, Tina
    Chulbul Pandey, Bajirao Singham, Veer Sooryavanshi, Inspector Vijay
    Mr. India, Krrish, G.One, Flying Jatt
    Majnu Bhai, Uday Shetty, Pappu Pager, Bhola
  `, `
    Jai = Veeru : x; Munna Bhai = Circuit : c; Raju = Shyam : c; Rancho = Farhan : c
    Gabbar Singh = Mogambo : c; Chulbul Pandey = Bajirao Singham : x; Geet = Poo : t
    Baburao Ganpatrao Apte = Circuit : f; Majnu Bhai = Uday Shetty : x; Chatur = Virus : m
    Mr. India = Mogambo : c; Basanti = Geet : c
  `, ['india']),

  s('bollywood-songs', 'Bollywood songs', '🎶', `
    Tum Hi Ho, Channa Mereya, Agar Tum Saath Ho, Kesariya, Raataan Lambiyan
    Chaiyya Chaiyya, Kajra Re, Sheila Ki Jawani, Munni Badnaam Hui, Chikni Chameli
    Kal Ho Naa Ho, Tujhe Dekha To, Pehla Nasha, Tum Se Hi
    Lungi Dance, Balam Pichkari, Badtameez Dil, London Thumakda, Gallan Goodiyaan
    Jai Ho, Maa Tujhe Salaam, Lakshya, Kandhon Se Milte Hain Kandhe
    Mere Sapno Ki Rani, Yeh Shaam Mastani, Pal Pal Dil Ke Paas, Lag Ja Gale, Ek Ladki Ko Dekha
    Naatu Naatu, Srivalli, Oo Antava, Rowdy Baby, Why This Kolaveri Di
  `, `
    Tum Hi Ho = Channa Mereya : c; Sheila Ki Jawani = Munni Badnaam Hui : x; Lungi Dance = Naatu Naatu : m
    Jai Ho = Maa Tujhe Salaam : c; Balam Pichkari = Badtameez Dil : x; Lag Ja Gale = Pal Pal Dil Ke Paas : c
    Kajra Re = Chaiyya Chaiyya : c; Why This Kolaveri Di = Lungi Dance : f
  `, ['india']),

  s('hollywood-actors', 'Hollywood actors', '🎩', `
    Leonardo DiCaprio, Brad Pitt, Johnny Depp, Tom Cruise
    Robert Downey Jr., Chris Evans, Chris Hemsworth, Chris Pratt, Mark Ruffalo
    Tom Hanks, Morgan Freeman, Denzel Washington, Al Pacino, Robert De Niro, Jack Nicholson
    Dwayne Johnson, Vin Diesel, Jason Statham, Sylvester Stallone, Arnold Schwarzenegger
    Ryan Reynolds, Ryan Gosling, Hugh Jackman, Chris Pine
    Keanu Reeves, Matt Damon, Ben Affleck, Christian Bale
    Will Smith, Jim Carrey, Adam Sandler, Eddie Murphy, Ben Stiller
    Tom Holland, Tobey Maguire, Andrew Garfield, Timothée Chalamet
    Cillian Murphy, Robert Pattinson, Benedict Cumberbatch, Henry Cavill
  `, `
    Ryan Reynolds = Ryan Gosling : t; Chris Evans = Chris Hemsworth : t; Tom Holland = Tobey Maguire : x
    Tobey Maguire = Andrew Garfield : x; Matt Damon = Ben Affleck : c; Sylvester Stallone = Arnold Schwarzenegger : c
    Vin Diesel = Dwayne Johnson : c; Christian Bale = Robert Pattinson : c; Tom Hanks = Tom Cruise : t
    Jim Carrey = Rowan Atkinson : c; Hugh Jackman = Ryan Reynolds : c
  `, ['global']),

  s('hollywood-actresses', 'Hollywood actresses', '🌟', `
    Scarlett Johansson, Jennifer Lawrence, Emma Stone, Margot Robbie
    Meryl Streep, Julia Roberts, Nicole Kidman, Sandra Bullock, Cate Blanchett
    Angelina Jolie, Jennifer Aniston, Cameron Diaz, Reese Witherspoon
    Emma Watson, Natalie Portman, Keira Knightley, Anne Hathaway
    Zendaya, Florence Pugh, Sydney Sweeney, Anya Taylor-Joy, Jenna Ortega
    Gal Gadot, Zoe Saldaña, Brie Larson, Elizabeth Olsen
    Audrey Hepburn, Marilyn Monroe, Grace Kelly, Elizabeth Taylor
    Viola Davis, Halle Berry, Lupita Nyong'o, Octavia Spencer
  `, `
    Emma Stone = Emma Watson : t; Jennifer Lawrence = Jennifer Aniston : t; Gal Gadot = Brie Larson : c
    Margot Robbie = Barbie : f; Audrey Hepburn = Marilyn Monroe : c; Scarlett Johansson = Elizabeth Olsen : c
    Zendaya = Jenna Ortega : c; Meryl Streep = Cate Blanchett : c
  `, ['global']),

  s('hollywood-movies', 'Hollywood movies', '🍿', `
    Titanic, The Notebook, La La Land, Notting Hill, Pretty Woman
    The Avengers, Avengers: Endgame, Avengers: Infinity War, Iron Man, Captain America, Thor
    The Dark Knight, Batman Begins, Joker, Man of Steel, Wonder Woman
    Inception, Interstellar, Tenet, Oppenheimer, Memento
    Jurassic Park, Jaws, E.T., Indiana Jones
    Star Wars, Star Trek, Dune, Avatar, The Matrix
    Harry Potter, The Lord of the Rings, The Hobbit, Narnia, Fantastic Beasts
    The Godfather, Goodfellas, Scarface, Pulp Fiction
    Fast & Furious, Mission: Impossible, John Wick, James Bond, Top Gun
    The Shawshank Redemption, Forrest Gump, The Green Mile, Fight Club
    Toy Story, Finding Nemo, Frozen, The Lion King, Shrek
    The Conjuring, It, The Exorcist, Annabelle, Scream
    Barbie, Mean Girls, The Hangover, Home Alone, Mrs. Doubtfire
  `, `
    Avengers: Endgame = Avengers: Infinity War : x; Barbie = Oppenheimer : f; Star Wars = Star Trek : t
    Harry Potter = Fantastic Beasts : c; The Lord of the Rings = The Hobbit : x; Jaws = Jurassic Park : m
    Titanic = Avatar : t; Inception = Interstellar : c; Batman Begins = The Dark Knight : x
    Toy Story = Finding Nemo : c; The Conjuring = Annabelle : x; Mission: Impossible = James Bond : c
    Fast & Furious = John Wick : c; Frozen = The Lion King : c; Home Alone = The Hangover : f
  `, ['global']),

  s('hollywood-characters', 'Hollywood characters', '🦸', `
    Iron Man, Captain America, Thor, Hulk, Black Widow, Spider-Man
    Batman, Superman, Wonder Woman, The Flash, Aquaman
    Joker, Thanos, Darth Vader, Voldemort, Hannibal Lecter
    Harry Potter, Hermione Granger, Ron Weasley, Dumbledore, Snape
    Frodo, Gandalf, Gollum, Aragorn, Legolas
    Luke Skywalker, Han Solo, Yoda, Princess Leia, Chewbacca
    James Bond, Ethan Hunt, Jason Bourne, John Wick
    Jack Sparrow, Indiana Jones, Rocky Balboa, Forrest Gump
    Neo, Morpheus, Trinity, Agent Smith
    Shrek, Donkey, Puss in Boots, Fiona
  `, `
    Batman = Iron Man : c; Gandalf = Dumbledore : x; Voldemort = Darth Vader : c; James Bond = Ethan Hunt : x
    Hulk = Shrek : f; Yoda = Gollum : f; Thanos = Joker : m; Superman = Thor : c
    Spider-Man = Batman : c; Hermione Granger = Ron Weasley : c; Jack Sparrow = Indiana Jones : c
  `, ['global']),

  s('friends', 'Friends (TV show)', '🛋️', `
    Ross, Rachel, Monica, Chandler, Joey, Phoebe
    Janice, Richard, Emily, Mike, Julie, Paolo, Kathy, Charlie
    Gunther, Ursula, Jack Geller, Judy Geller, Ben, Emma, Estelle, Carol, Susan
    Marcel the monkey, The chick, The duck, Ugly Naked Guy, Hugsy
    Pivot!, We were on a break!, How you doin'?, Unagi, Smelly Cat, Joey doesn't share food
    Central Perk, The orange couch, Monica's purple door, Thanksgiving turkey head, Leather pants, The Routine
  `, `
    Ross = Rachel : c; Monica = Chandler : c; Joey = Chandler : c; Phoebe = Ursula : x
    Janice = Gunther : f; Marcel the monkey = Hugsy : f; The chick = The duck : x
    Pivot! = Unagi : m; Smelly Cat = Marcel the monkey : f; Ross = Ben : c
  `, ['global']),

  s('sitcoms', 'Sitcoms', '📺', `
    Friends, How I Met Your Mother, New Girl
    The Office, Parks and Recreation, Brooklyn Nine-Nine, Superstore, Abbott Elementary
    The Big Bang Theory, Young Sheldon, The IT Crowd, Silicon Valley
    Modern Family, Arrested Development, Schitt's Creek, Malcolm in the Middle
    Sarabhai vs Sarabhai, Khichdi, Hum Paanch, Dekh Bhai Dekh
    Taarak Mehta Ka Ooltah Chashmah, Bhabiji Ghar Par Hain!, FIR, Office Office
    Meri Bassai, Jire Khursani, Tito Satya, Bhadragol
    Seinfeld, Curb Your Enthusiasm, Mr. Bean, Fawlty Towers
  `, `
    Friends = How I Met Your Mother : x; The Big Bang Theory = Young Sheldon : x; Sarabhai vs Sarabhai = Khichdi : c
    The Office = Parks and Recreation : x; Brooklyn Nine-Nine = FIR : f; Meri Bassai = Jire Khursani : c
    Taarak Mehta Ka Ooltah Chashmah = Bhabiji Ghar Par Hain! : c; Mr. Bean = Office Office : f
  `),

  s('web-series-india', 'Indian web series', '📱', `
    Mirzapur, Sacred Games, Paatal Lok, Aashram, Rangbaaz
    Panchayat, Gullak, Kota Factory, Aspirants
    The Family Man, Special Ops, Farzi, Breathe
    TVF Pitchers, Permanent Roommates, Little Things, Four More Shots Please!
    Scam 1992, Rocket Boys, Delhi Crime, Jamtara
    Made in Heaven, Heeramandi, Kaala Paani, Asur
  `, `
    Mirzapur = Sacred Games : c; Panchayat = Gullak : x; Kota Factory = Aspirants : x
    Farzi = Scam 1992 : t; The Family Man = Special Ops : x; Permanent Roommates = Little Things : x
    TVF Pitchers = Kota Factory : m; Paatal Lok = Delhi Crime : c
  `, ['india']),

  s('web-series-global', 'Streaming hits', '🍿', `
    Game of Thrones, House of the Dragon, The Witcher, The Rings of Power
    Breaking Bad, Better Call Saul, Narcos, Ozark
    Money Heist, Squid Game, Alice in Borderland
    Stranger Things, Dark, Wednesday, Black Mirror
    The Crown, Bridgerton, Peaky Blinders, Downton Abbey
    The Boys, Invincible, Lucifer, The Umbrella Academy
    Emily in Paris, You, Gossip Girl, Sex Education
    Sherlock, The Last of Us, Succession, Ted Lasso
  `, `
    Breaking Bad = Better Call Saul : x; Game of Thrones = House of the Dragon : x; Money Heist = Squid Game : c
    Stranger Things = Dark : c; The Crown = Bridgerton : c; Narcos = Peaky Blinders : c; Emily in Paris = Gossip Girl : c
    Wednesday = Stranger Things : c; The Boys = Invincible : x
  `, ['global']),

  s('anime', 'Anime', '🍥', `
    Naruto, Boruto, One Piece, Bleach, Dragon Ball Z
    Attack on Titan, Demon Slayer, Jujutsu Kaisen, Chainsaw Man, My Hero Academia
    Death Note, Code Geass, Monster, Erased
    Pokémon, Digimon, Doraemon, Shin-chan, Beyblade, Ninja Hattori, Detective Conan
    Spirited Away, My Neighbor Totoro, Howl's Moving Castle, Your Name, Princess Mononoke
    Fullmetal Alchemist, Hunter x Hunter, One Punch Man, Mob Psycho 100, Tokyo Ghoul
    Goku, Vegeta; Naruto Uzumaki, Sasuke Uchiha; Luffy, Zoro; Light Yagami, L
    Tanjiro, Nezuko; Eren Yeager, Levi Ackerman; Pikachu, Ash Ketchum; Nobita, Gian, Suneo
  `, `
    Naruto = Boruto : x; Pokémon = Digimon : x; Doraemon = Shin-chan : c; Goku = Naruto Uzumaki : c
    Death Note = Code Geass : c; Attack on Titan = Demon Slayer : m; Spirited Away = My Neighbor Totoro : x
    One Piece = Naruto : c; Pikachu = Doraemon : f; One Punch Man = Mob Psycho 100 : x; Light Yagami = L : c
  `),

  s('cartoons', 'Cartoons', '🐭', `
    Tom and Jerry, Oggy and the Cockroaches, Looney Tunes, Popeye
    Chhota Bheem, Motu Patlu, Little Singham, Roll No. 21, Little Krishna
    Dexter's Laboratory, The Powerpuff Girls, Johnny Bravo, Courage the Cowardly Dog, Ed Edd n Eddy
    Ben 10, Avatar: The Last Airbender, Samurai Jack, Teen Titans
    SpongeBob SquarePants, Phineas and Ferb, Gravity Falls, Adventure Time
    The Simpsons, Family Guy, South Park, Rick and Morty, Futurama
    Peppa Pig, Bluey, Paw Patrol, Pingu, Noddy, Bob the Builder
    Mickey Mouse, Donald Duck, Goofy, Scooby-Doo, The Flintstones
    Bugs Bunny, Daffy Duck, Tweety, Sylvester; Road Runner, Wile E. Coyote
  `, `
    Tom and Jerry = Oggy and the Cockroaches : c; Chhota Bheem = Motu Patlu : c; The Simpsons = Family Guy : x
    Peppa Pig = Bluey : c; Mickey Mouse = Bugs Bunny : c; Ben 10 = Little Singham : m; Popeye = Chhota Bheem : f
    Road Runner = Tom and Jerry : c; Pingu = Noddy : c
  `, ['kids']),

  s('celebrities', 'Famous celebrities', '📸', `
    Kim Kardashian, Kylie Jenner, Kendall Jenner, Paris Hilton
    Elon Musk, Jeff Bezos, Mark Zuckerberg, Bill Gates, Steve Jobs
    Sundar Pichai, Satya Nadella, Ratan Tata, Mukesh Ambani, Narayana Murthy
    Oprah Winfrey, Ellen DeGeneres, Jimmy Fallon, Karan Johar
    MrBeast, PewDiePie, CarryMinati, Bhuvan Bam, Ashish Chanchlani
    Zakir Khan, Kapil Sharma, Tanmay Bhat, Samay Raina, Kenny Sebastian, Biswa Kalyan Rath
    Gordon Ramsay, Jamie Oliver, Sanjeev Kapoor, Ranveer Brar, Vikas Khanna
    Princess Diana, Queen Elizabeth II, Prince Harry, Meghan Markle
    Farah Khan, Rohit Shetty, Sanjay Leela Bhansali, Rajkumar Hirani
  `, `
    Elon Musk = Jeff Bezos : c; Bill Gates = Steve Jobs : c; CarryMinati = Bhuvan Bam : c
    Kim Kardashian = Kylie Jenner : x; Gordon Ramsay = Sanjeev Kapoor : c; Sundar Pichai = Satya Nadella : x
    Zakir Khan = Kenny Sebastian : c; Karan Johar = Farah Khan : c; MrBeast = CarryMinati : c
  `),

  s('singers', 'Singers', '🎤', `
    Arijit Singh, Atif Aslam, Sonu Nigam, KK, Shaan, Mohit Chauhan, Jubin Nautiyal, Armaan Malik, Tony Kakkar
    Shreya Ghoshal, Sunidhi Chauhan, Neha Kakkar, Alka Yagnik, Kavita Krishnamurthy, Monali Thakur
    !Lata Mangeshkar, Asha Bhosle
    Kishore Kumar, Mohammed Rafi, Mukesh, Kumar Sanu, Udit Narayan
    Badshah, Yo Yo Honey Singh, Raftaar, Divine, Emiway Bantai, King
    Diljit Dosanjh, AP Dhillon, Karan Aujla, Guru Randhawa, Sidhu Moose Wala
    Taylor Swift, Ariana Grande, Selena Gomez, Billie Eilish, Olivia Rodrigo, Dua Lipa, Sabrina Carpenter
    Justin Bieber, Ed Sheeran, Shawn Mendes, Harry Styles, Bruno Mars, The Weeknd, Charlie Puth
    Michael Jackson, Madonna, Elvis Presley, Whitney Houston, Freddie Mercury
    Beyoncé, Rihanna, Lady Gaga, Katy Perry, Shakira, Adele
    Eminem, Drake, Jay-Z, Travis Scott, Kendrick Lamar, Snoop Dogg
    BTS, BLACKPINK, EXO, TWICE, Stray Kids, NewJeans
    Narayan Gopal, Aruna Lama, Ambar Gurung, Gopal Yonjan
    Sushant KC, Sajjan Raj Vaidya, Swoopna Suman, Bartika Eam Rai, Trishala Gurung
    Hemanta Mukherjee, Manna Dey, Sandhya Mukherjee; Anupam Roy, Nachiketa, Kabir Suman, Lopamudra Mitra
  `, `
    Arijit Singh = Atif Aslam : c; Kumar Sanu = Udit Narayan : x; Neha Kakkar = Tony Kakkar : x
    Justin Bieber = Shawn Mendes : c; Badshah = Yo Yo Honey Singh : x; Beyoncé = Rihanna : c
    Sonu Nigam = Shaan : c; Kishore Kumar = Mohammed Rafi : c; Taylor Swift = Selena Gomez : c
    Narayan Gopal = Kishore Kumar : c; BTS = BLACKPINK : c; Diljit Dosanjh = AP Dhillon : c
  `),

  s('musicians', 'Musicians & bands', '🎸', `
    A. R. Rahman, Ilaiyaraaja, Anirudh Ravichander
    Pritam, Vishal-Shekhar, Shankar-Ehsaan-Loy, Amit Trivedi, Sachin-Jigar
    R. D. Burman, S. D. Burman, Laxmikant-Pyarelal, Kalyanji-Anandji
    Ravi Shankar, Zakir Hussain, Hariprasad Chaurasia, Bismillah Khan, Shivkumar Sharma, Amjad Ali Khan
    Mozart, Beethoven, Bach, Chopin, Vivaldi, Tchaikovsky
    Hans Zimmer, John Williams, Ennio Morricone, Ludwig Göransson
    The Beatles, The Rolling Stones, Queen, Pink Floyd, Led Zeppelin
    Coldplay, Imagine Dragons, Maroon 5, OneRepublic
    Linkin Park, Metallica, Nirvana, Green Day, Guns N' Roses
    One Direction, Backstreet Boys, Jonas Brothers, Westlife
    Indian Ocean, Euphoria, The Local Train, When Chai Met Toast, Parikrama
    Nepathya, 1974 AD, The Elements, Albatross, Kutumba
  `, `
    Mozart = Beethoven : c; Hans Zimmer = John Williams : c; A. R. Rahman = Hans Zimmer : m
    Coldplay = Imagine Dragons : c; One Direction = Backstreet Boys : c; Zakir Hussain = Ravi Shankar : c
    Nepathya = 1974 AD : x; R. D. Burman = S. D. Burman : x; The Beatles = Queen : c; Linkin Park = Metallica : c
  `),

  s('cricketers', 'Cricketers', '🏏', `
    Sachin Tendulkar, Sunil Gavaskar, Rahul Dravid, Sourav Ganguly, VVS Laxman
    Virat Kohli, Rohit Sharma, Shubman Gill, KL Rahul
    MS Dhoni, Kapil Dev, Yuvraj Singh, Hardik Pandya
    Jasprit Bumrah, Zaheer Khan, Mohammed Shami, Anil Kumble, Harbhajan Singh
    Ricky Ponting, Brian Lara, AB de Villiers, Steve Smith, Kane Williamson, Joe Root
    Shane Warne, Muttiah Muralitharan, Wasim Akram, Shoaib Akhtar, Glenn McGrath
    Paras Khadka, Rohit Paudel, Kushal Bhurtel, Sompal Kami, Dipendra Singh Airee
    Shakib Al Hasan, Tamim Iqbal, Mashrafe Mortaza, Mushfiqur Rahim
  `, `
    Sachin Tendulkar = Virat Kohli : c; MS Dhoni = Kapil Dev : c; Shane Warne = Muttiah Muralitharan : x
    Rohit Sharma = Rohit Paudel : t; Brian Lara = Sachin Tendulkar : c; Paras Khadka = MS Dhoni : c
    Jasprit Bumrah = Wasim Akram : c; Sourav Ganguly = Rahul Dravid : c; Shakib Al Hasan = Hardik Pandya : c
  `),

  s('sports-stars', 'Sports legends', '🏅', `
    Lionel Messi, Cristiano Ronaldo, Neymar, Kylian Mbappé, Erling Haaland
    Pelé, Diego Maradona, Zinedine Zidane, Ronaldinho, David Beckham, Sunil Chhetri, Bhaichung Bhutia
    Roger Federer, Rafael Nadal, Novak Djokovic, Serena Williams, Venus Williams, Sania Mirza, Leander Paes
    Usain Bolt, Neeraj Chopra, Milkha Singh, P. T. Usha, Michael Phelps, Simone Biles
    P. V. Sindhu, Saina Nehwal, Mary Kom, Abhinav Bindra
    Muhammad Ali, Mike Tyson, Floyd Mayweather
    John Cena, The Undertaker, The Great Khali, Brock Lesnar, Triple H
    Michael Jordan, LeBron James, Kobe Bryant, Stephen Curry
    Lewis Hamilton, Max Verstappen, Michael Schumacher, Ayrton Senna
    Viswanathan Anand, Magnus Carlsen, D. Gukesh, Garry Kasparov, Bobby Fischer
  `, `
    Lionel Messi = Cristiano Ronaldo : c; Roger Federer = Rafael Nadal : c; Serena Williams = Venus Williams : x
    Pelé = Diego Maradona : c; Usain Bolt = Milkha Singh : c; Saina Nehwal = P. V. Sindhu : x
    Michael Jordan = LeBron James : c; Magnus Carlsen = Viswanathan Anand : c; John Cena = The Undertaker : c
    Cristiano Ronaldo = Ronaldinho : t; Muhammad Ali = Mike Tyson : c; Lewis Hamilton = Michael Schumacher : c
  `),

  s('video-games', 'Video games', '🎮', `
    Minecraft, Roblox, Terraria, Stardew Valley
    Fortnite, PUBG, Free Fire, Apex Legends, Call of Duty, Valorant, Counter-Strike
    GTA V, Red Dead Redemption, Watch Dogs, Cyberpunk 2077
    FIFA, eFootball, NBA 2K, Rocket League
    Super Mario, Sonic, Pac-Man, Tetris, Donkey Kong, Street Fighter
    The Legend of Zelda, Elden Ring, Dark Souls, Skyrim, The Witcher 3
    Pokémon Go, Animal Crossing, Mario Kart, Super Smash Bros.
    Candy Crush, Subway Surfers, Temple Run, Angry Birds, Clash of Clans, Clash Royale, Ludo King
    God of War, Uncharted, The Last of Us Part II, Marvel's Spider-Man
    League of Legends, Dota 2, Mobile Legends
    Among Us, Fall Guys, Stumble Guys
  `, `
    PUBG = Free Fire : c; Fortnite = PUBG : c; Minecraft = Roblox : c; FIFA = eFootball : x
    Call of Duty = Counter-Strike : c; Temple Run = Subway Surfers : x; Clash of Clans = Clash Royale : x
    Fall Guys = Stumble Guys : x; Super Mario = Sonic : c; Pac-Man = Tetris : c; Dota 2 = League of Legends : x
    Ludo King = Among Us : m; Candy Crush = Angry Birds : c
  `),

  s('nepali-movies', 'Nepali movies', '🎥', `
    !Kabaddi, Kabaddi Kabaddi, Kabaddi Kabaddi Kabaddi, Kabaddi 4
    Chha Ekan Chha, Chhakka Panja, Chhakka Panja 2, Jatrai Jatra, Jatra
    Loot, Loot 2, Pashupati Prasad
    Kusume Rumal, Kanchhi, Darpan Chhaya, Maitighar
    Kalo Pothi, Bulbul, Talakjung vs Tulke, Seto Surya
    Prem Geet, Prem Geet 2, Prem Geet 3
  `, `
    Chhakka Panja = Chha Ekan Chha : c; Loot = Loot 2 : x; Jatra = Jatrai Jatra : x
    Kalo Pothi = Bulbul : c; Kusume Rumal = Darpan Chhaya : c; Prem Geet = Prem Geet 2 : x
  `, ['nepal']),
])
