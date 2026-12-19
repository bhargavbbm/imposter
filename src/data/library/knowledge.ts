import { category } from './dsl'

export default category('know', 'Knowledge', '📚', 'Geography, history, books, myths and music', (s) => [
  s('geography', 'Geography', '🧭', `
    Continent, Country, State, City, Village
    Asia, Europe, Africa, North America, South America, Antarctica, Oceania
    Equator, Tropic of Cancer, Tropic of Capricorn, Prime Meridian, International Date Line
    Latitude, Longitude, Altitude, Time zone
    Himalayas, Andes, Alps, Rockies, Western Ghats, Aravalli
    Ganga, Yamuna, Brahmaputra, Indus, Koshi, Gandaki, Godavari, Narmada
    Nile, Amazon, Mississippi, Thames, Danube, Yangtze
    Sahara, Thar, Gobi, Kalahari, Atacama
    Pacific Ocean, Atlantic Ocean, Indian Ocean, Arctic Ocean, Southern Ocean
    Bay of Bengal, Arabian Sea, Mediterranean Sea, Red Sea, Dead Sea, Caspian Sea
    Archipelago, Delta, Isthmus, Strait, Peninsula
    Sundarbans, Deccan Plateau, Terai, Chota Nagpur Plateau
  `, `
    Latitude = Longitude : x; Equator = Prime Meridian : c; Tropic of Cancer = Tropic of Capricorn : x; Himalayas = Alps : c
    Ganga = Yamuna : c; Nile = Amazon : c; Sahara = Thar : c; Pacific Ocean = Atlantic Ocean : c; Red Sea = Dead Sea : x
    Bay of Bengal = Arabian Sea : c; Strait = Isthmus : t; Koshi = Gandaki : x; Caspian Sea = Lake : h
  `),

  s('history', 'History', '🏛️', `
    Indus Valley Civilisation, Harappa, Mohenjo-daro, Vedic period
    Maurya Empire, Gupta Empire, Mughal Empire, Maratha Empire, Chola dynasty, Vijayanagara Empire
    British Raj, East India Company, Revolt of 1857, Partition of India
    Dandi March, Quit India Movement, Non-cooperation movement, Jallianwala Bagh
    Roman Empire, Ancient Egypt, Ancient Greece, Mesopotamia, Persian Empire
    World War I, World War II, Cold War, French Revolution, American Revolution, Industrial Revolution
    Pharaoh, Emperor, Sultan, Maharaja, Tsar
    Samurai, Knight, Viking, Gladiator, Spartan, Pirate
    Berlin Wall, Iron Curtain, Space Race
    Renaissance, Middle Ages, Stone Age, Bronze Age, Iron Age
    Unification of Nepal, Gorkha Kingdom, Rana regime, Malla dynasty, Licchavi period
    Napoleon, Julius Caesar, Alexander the Great, Genghis Khan, Cleopatra
    Silk Road, Columbus, Vasco da Gama, Marco Polo, Ibn Battuta
    Battle of Plassey, Battle of Panipat, Battle of Haldighati, Battle of Waterloo, Anglo-Nepalese War
  `, `
    Harappa = Mohenjo-daro : x; Maurya Empire = Gupta Empire : c; World War I = World War II : x; Samurai = Knight : c
    Viking = Pirate : c; Stone Age = Iron Age : c; Napoleon = Julius Caesar : c; Alexander the Great = Genghis Khan : c
    Columbus = Vasco da Gama : x; Battle of Plassey = Battle of Panipat : c; French Revolution = Industrial Revolution : t
    Rana regime = Malla dynasty : h; Pharaoh = Maharaja : c; Berlin Wall = Great Wall of China : t
  `),

  s('literature', 'Literature', '✒️', `
    Shakespeare, Charles Dickens, Jane Austen, Leo Tolstoy, Mark Twain
    J. K. Rowling, J. R. R. Tolkien, C. S. Lewis, George R. R. Martin, Roald Dahl
    Agatha Christie, Arthur Conan Doyle, Dan Brown, Stephen King
    Premchand, Rabindranath Tagore, Harivansh Rai Bachchan, Mirza Ghalib, Gulzar
    Chetan Bhagat, Amish Tripathi, Ruskin Bond, R. K. Narayan, Sudha Murty, Durjoy Datta
    Laxmi Prasad Devkota, Parijat, Buddhi Sagar, Narayan Wagle, Jhamak Ghimire
    Sarat Chandra Chattopadhyay, Bankim Chandra Chatterjee, Sunil Gangopadhyay, Humayun Ahmed
    Novel, Short story, Poem, Novella, Play, Biography, Autobiography
    Haiku, Sonnet, Limerick, Ghazal, Doha, Shayari
    Metaphor, Simile, Alliteration, Irony, Personification, Hyperbole
    Protagonist, Antagonist, Narrator, Plot twist, Climax, Cliffhanger
    Fairy tale, Fable, Myth, Legend, Folk tale
    Sherlock Holmes, Hercule Poirot, Byomkesh Bakshi, Feluda, Miss Marple
  `, `
    Shakespeare = Kalidasa : c; Sherlock Holmes = Hercule Poirot : c; Byomkesh Bakshi = Feluda : x; Metaphor = Simile : x
    Novel = Novella : x; Biography = Autobiography : x; Protagonist = Antagonist : c; Fable = Fairy tale : c
    Ghazal = Shayari : c; J. R. R. Tolkien = George R. R. Martin : c; Agatha Christie = Arthur Conan Doyle : c
    Chetan Bhagat = Durjoy Datta : x; Mirza Ghalib = Gulzar : c; Irony = Sarcasm : h
  `),

  s('books', 'Books', '📖', `
    Harry Potter, The Lord of the Rings, The Hobbit, The Chronicles of Narnia, Percy Jackson, The Hunger Games
    Pride and Prejudice, Jane Eyre, Wuthering Heights, Little Women, Emma
    1984, Animal Farm, Brave New World, Fahrenheit 451, The Handmaid's Tale
    To Kill a Mockingbird, The Great Gatsby, The Catcher in the Rye, Of Mice and Men
    The Alchemist, The Little Prince, Life of Pi, The Kite Runner
    Five Point Someone, 2 States, Half Girlfriend, The 3 Mistakes of My Life
    The Immortals of Meluha, The Palace of Illusions, Ramayana, Mahabharata
    Malgudi Days, The God of Small Things, Midnight's Children, The White Tiger, A Suitable Boy, The Room on the Roof
    Atomic Habits, Rich Dad Poor Dad, The Psychology of Money, Think and Grow Rich, Ikigai, Deep Work
    Murder on the Orient Express, The Da Vinci Code, Gone Girl, And Then There Were None
    Diary of a Wimpy Kid, Geronimo Stilton, The Famous Five, Secret Seven, Nancy Drew, Hardy Boys, Goosebumps
    Panchatantra, Jataka Tales, Akbar-Birbal, Tenali Raman, Amar Chitra Katha, Tinkle
    Muna Madan, Shirishko Phool, Palpasa Café, Seto Bagh, Karnali Blues
    Pather Panchali, Devdas, Gitanjali, Parineeta
  `, `
    Harry Potter = Percy Jackson : c; 1984 = Animal Farm : c; The Hobbit = The Lord of the Rings : x; Five Point Someone = 2 States : c
    Atomic Habits = Ikigai : c; Rich Dad Poor Dad = The Psychology of Money : c; Panchatantra = Jataka Tales : x
    Akbar-Birbal = Tenali Raman : x; Nancy Drew = Hardy Boys : x; The Famous Five = Secret Seven : x
    Diary of a Wimpy Kid = Geronimo Stilton : c; Muna Madan = Shirishko Phool : c; Five Point Someone = 3 Idiots : t
    Palpasa Café = Karnali Blues : c; Devdas = Parineeta : c
  `),

  s('mythology', 'World mythology', '⚡', `
    Zeus, Poseidon, Hades, Athena, Apollo, Aphrodite, Ares, Hermes
    Jupiter, Neptune, Mars, Venus, Mercury
    Odin, Thor, Loki, Freya, Baldur
    Ra, Anubis, Osiris, Isis, Horus
    Hercules, Achilles, Perseus, Odysseus, Theseus
    Medusa, Minotaur, Cyclops, Hydra, Cerberus, Kraken
    Dragon, Phoenix, Unicorn, Griffin, Pegasus, Mermaid
    Vampire, Werewolf, Zombie, Ghost, Banshee
    Valhalla, Olympus, Asgard, Atlantis, El Dorado, Shangri-La
    Trojan Horse, Pandora's box, Achilles' heel, Holy Grail
    Yeti, Bigfoot, Loch Ness Monster, Chupacabra
    Genie, Magic carpet, Sinbad, Aladdin
    Amaterasu, Susanoo, Kitsune, Oni
  `, `
    Zeus = Odin : c; Vampire = Werewolf : c; Unicorn = Pegasus : x; Yeti = Bigfoot : x; Atlantis = El Dorado : c
    Olympus = Asgard : c; Zeus = Jupiter : x; Poseidon = Neptune : x; Ares = Mars : x; Aphrodite = Venus : x; Hermes = Mercury : x
    Thor = Zeus : c; Medusa = Hydra : c; Dragon = Phoenix : c; Genie = Fairy godmother : c; Loki = Hermes : h
  `),

  s('music', 'Music', '🎼', `
    Guitar, Bass guitar, Ukulele, Banjo
    Violin, Viola, Cello, Double bass
    Sitar, Sarod, Veena, Santoor, Sarangi
    Piano, Keyboard, Harmonium, Organ, Synthesizer
    Drums, Tabla, Dhol, Mridangam, Madal, Djembe, Bongo
    Flute, Bansuri, Saxophone, Trumpet, Clarinet, Shehnai, Harmonica
    Rock, Metal, Punk, Grunge
    Pop, K-pop, Indie pop, Bollywood music
    Hip hop, Rap, R&B, Trap
    Jazz, Blues, Soul, Funk
    EDM, House, Techno, Dubstep, Lo-fi
    Classical, Opera, Symphony, Orchestra
    Bhajan, Qawwali, Ghazal, Sufi, Kirtan
    Hindustani classical, Carnatic music, Raga, Taal
    Folk, Lok geet, Dohori, Baul, Bhangra, Lavani
    Melody, Rhythm, Harmony, Tempo, Beat
    Concert, Music festival, Jam session, Open mic, Karaoke
    Album, Single, Playlist, Remix, Cover song, Mashup
  `, `
    Guitar = Ukulele : c; Violin = Cello : c; Sitar = Sarod : x; Piano = Harmonium : c; Tabla = Dhol : c; Flute = Bansuri : x
    Rap = Hip hop : x; Jazz = Blues : x; Qawwali = Sufi : x; Remix = Mashup : x; Album = Playlist : c; Raga = Taal : c
    Concert = Music festival : c; Trumpet = Saxophone : c; Tabla = Mridangam : c; Madal = Dhol : c
  `),
])
